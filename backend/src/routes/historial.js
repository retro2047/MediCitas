const express = require('express');
const pool = require('../db');
const { verificarToken, soloRol } = require('../middleware/auth');

const router = express.Router();
router.use(verificarToken);

const TIPOS = ['consulta', 'receta', 'resultado'];

const SELECT_REGISTRO = `
  SELECT r.id, r.tipo, r.titulo, r.descripcion, r.resultado, r.origen, r.fecha,
         r.paciente_id, p.nombre AS paciente,
         r.medico_id, m.nombre AS medico, r.cita_id, r.updated_at
  FROM registros_medicos r
  JOIN pacientes p     ON p.id = r.paciente_id
  LEFT JOIN medicos m  ON m.id = r.medico_id`;

// ¿Este paciente ha tenido alguna cita con este médico?
async function esPacienteDelMedico(pacienteId, medicoId) {
    const { rows } = await pool.query(
        `SELECT 1 FROM citas c
     JOIN horarios h ON h.id = c.horario_id
     WHERE c.paciente_id = $1 AND h.medico_id = $2
     LIMIT 1`,
        [pacienteId, medicoId]
    );
    return rows.length > 0;
}

// GET /historial?tipo=receta
//   paciente → su propio historial
//   médico   → las notas que él escribió (sección "Notas recientes")
router.get('/', async (req, res) => {
    const { rol, perfilId } = req.usuario;
    const columna = rol === 'paciente' ? 'r.paciente_id' : 'r.medico_id';
    const tipo = req.query.tipo || null;

    const { rows } = await pool.query(
        `${SELECT_REGISTRO}
     WHERE ${columna} = $1 AND ($2::text IS NULL OR r.tipo = $2)
     ORDER BY r.fecha DESC, r.created_at DESC`,
        [perfilId, tipo]
    );
    res.json(rows);
});

// GET /historial/pacientes  → los pacientes que han tenido cita con este médico
router.get('/pacientes', soloRol('medico'), async (req, res) => {
    const { rows } = await pool.query(
        `SELECT DISTINCT p.id, p.nombre, p.dui
     FROM pacientes p
     JOIN citas c    ON c.paciente_id = p.id
     JOIN horarios h ON h.id = c.horario_id
     WHERE h.medico_id = $1
     ORDER BY p.nombre`,
        [req.usuario.perfilId]
    );
    res.json(rows);
});

// GET /historial/pacientes/:id  → expediente completo de uno de sus pacientes
router.get('/pacientes/:id', soloRol('medico'), async (req, res) => {
    if (!(await esPacienteDelMedico(req.params.id, req.usuario.perfilId))) {
        return res.status(404).json({ error: 'Paciente no encontrado' });
    }
    const { rows } = await pool.query(
        `${SELECT_REGISTRO} WHERE r.paciente_id = $1 ORDER BY r.fecha DESC, r.created_at DESC`,
        [req.params.id]
    );
    res.json(rows);
});

// POST /historial  → el médico agrega una nota al expediente
router.post('/', soloRol('medico'), async (req, res) => {
    const { id, paciente_id, cita_id, tipo, titulo, descripcion, resultado, fecha } = req.body ?? {};

    if (!paciente_id || !tipo || !titulo) {
        return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    if (!TIPOS.includes(tipo)) {
        return res.status(400).json({ error: `El tipo debe ser: ${TIPOS.join(', ')}` });
    }
    if (!(await esPacienteDelMedico(paciente_id, req.usuario.perfilId))) {
        return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const { rows } = await pool.query(
        `INSERT INTO registros_medicos
       (id, paciente_id, medico_id, cita_id, tipo, titulo, descripcion, resultado, fecha)
     VALUES (COALESCE($1, gen_random_uuid()), $2, $3, $4, $5, $6, $7, $8, COALESCE($9, CURRENT_DATE))
     ON CONFLICT (id) DO NOTHING
     RETURNING id`,
        [id || null, paciente_id, req.usuario.perfilId, cita_id || null, tipo, titulo,
        descripcion || null, resultado || null, fecha || null]
    );
    // Si la nota ya existía (la cola la reenvió), no se duplica: se devuelve la que ya está guardada
    const notaId = rows[0]?.id ?? id;
    const { rows: creado } = await pool.query(`${SELECT_REGISTRO} WHERE r.id = $1`, [notaId]);
    res.status(rows.length ? 201 : 200).json(creado[0]);
});

// PATCH /historial/:id  → el médico edita una nota que él escribió ("Editar Nota")
router.patch('/:id', soloRol('medico'), async (req, res) => {
    const { titulo, descripcion, resultado } = req.body ?? {};

    const { rows } = await pool.query(
        `UPDATE registros_medicos
     SET titulo      = COALESCE($1, titulo),
         descripcion = COALESCE($2, descripcion),
         resultado   = COALESCE($3, resultado)
     WHERE id = $4 AND medico_id = $5
     RETURNING id`,
        [titulo ?? null, descripcion ?? null, resultado ?? null, req.params.id, req.usuario.perfilId]
    );
    if (rows.length === 0) {
        return res.status(404).json({ error: 'Nota no encontrada' });
    }
    const { rows: editado } = await pool.query(`${SELECT_REGISTRO} WHERE r.id = $1`, [rows[0].id]);
    res.json(editado[0]);
});

// DELETE /historial/:id  → el médico elimina una nota que él escribió
router.delete('/:id', soloRol('medico'), async (req, res) => {
    const { rowCount } = await pool.query(
        'DELETE FROM registros_medicos WHERE id = $1 AND medico_id = $2',
        [req.params.id, req.usuario.perfilId]
    );
    if (rowCount === 0) {
        // Si la nota ya no existe (la cola sin conexión reenvió el borrado), no es un error
        const { rows } = await pool.query('SELECT 1 FROM registros_medicos WHERE id = $1', [req.params.id]);
        if (rows.length > 0) {
            return res.status(404).json({ error: 'Nota no encontrada' });
        }
        return res.json({ mensaje: 'La nota ya había sido eliminada' });
    }
    res.json({ mensaje: 'Nota eliminada' });
});

module.exports = router;