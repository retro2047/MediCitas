const express = require('express');
const pool = require('../db');
const { verificarToken, soloRol } = require('../middleware/auth');

const router = express.Router();
router.use(verificarToken);

// Consulta base: una cita con todo lo que muestran las tarjetas
const SELECT_CITA = `
  SELECT c.id, c.estado, c.motivo, c.paciente_id, c.horario_id,
         h.fecha_hora, h.sede, h.medico_id,
         m.nombre AS medico, e.nombre AS especialidad,
         p.nombre AS paciente, p.dui AS paciente_dui
  FROM citas c
  JOIN horarios h       ON h.id = c.horario_id
  JOIN medicos m        ON m.id = h.medico_id
  JOIN especialidades e ON e.id = m.especialidad_id
  JOIN pacientes p      ON p.id = c.paciente_id`;

// Revisa si la cita le pertenece a quien hace la petición
function esDuenio(cita, usuario) {
    return usuario.rol === 'paciente'
        ? cita.paciente_id === usuario.perfilId
        : cita.medico_id === usuario.perfilId;
}

async function buscarCita(id) {
    const { rows } = await pool.query(`${SELECT_CITA} WHERE c.id = $1`, [id]);
    return rows[0];
}

// ¿El paciente ya tiene otra cita activa a esa misma hora?
async function tieneConflictoHorarioPaciente(pacienteId, fechaHora, excluirCitaId = null) {
  const params = [pacienteId, fechaHora];
  let filtroExcluir = '';
  if (excluirCitaId) {
    params.push(excluirCitaId);
    filtroExcluir = 'AND c.id <> $3';
  }
  const { rows } = await pool.query(
    `SELECT c.id
     FROM citas c
     JOIN horarios h ON h.id = c.horario_id
     WHERE c.paciente_id = $1
       AND c.estado IN ('pendiente', 'confirmada')
       AND h.fecha_hora = $2
       ${filtroExcluir}
     LIMIT 1`,
    params
  );
  return rows.length > 0;
}
// GET /citas            → todas mis citas
// GET /citas?proximas=1 → solo las futuras y no canceladas
router.get('/', async (req, res) => {
    const { rol, perfilId } = req.usuario;
    const columna = rol === 'paciente' ? 'c.paciente_id' : 'h.medico_id';
    const filtroProximas = req.query.proximas
        ? `AND h.fecha_hora > now() AND c.estado IN ('pendiente', 'confirmada')`
        : '';

    const { rows } = await pool.query(
        `${SELECT_CITA} WHERE ${columna} = $1 ${filtroProximas} ORDER BY h.fecha_hora`,
        [perfilId]
    );
    res.json(rows);
});

// POST /citas  (solo pacientes)
router.post('/', soloRol('paciente'), async (req, res) => {
    const { id, horario_id, motivo } = req.body ?? {};

    if (!horario_id) {
        return res.status(400).json({ error: 'Falta el horario' });
    }

    const { rows: horarios } = await pool.query(
        'SELECT fecha_hora, fecha_hora > now() AS futuro FROM horarios WHERE id = $1',
        [horario_id]
    );
    if (horarios.length === 0) {
        return res.status(404).json({ error: 'Ese horario no existe' });
    }
    if (!horarios[0].futuro) {
        return res.status(400).json({ error: 'Ese horario ya pasó' });
    }

  if (await tieneConflictoHorarioPaciente(req.usuario.perfilId, horarios[0].fecha_hora)) {
    return res.status(409).json({ error: 'Ya tienes otra cita agendada en esa misma fecha y hora' });
  }
    try {
        const { rows } = await pool.query(
            `INSERT INTO citas (id, paciente_id, horario_id, motivo)
       VALUES (COALESCE($1, gen_random_uuid()), $2, $3, $4)
       RETURNING id`,
            [id || null, req.usuario.perfilId, horario_id, motivo || null]
        );
        res.status(201).json(await buscarCita(rows[0].id));
    } catch (err) {
        if (err.constraint === 'citas_horario_activo') {
            return res.status(409).json({ error: 'Ese horario ya fue reservado' });
        }
        if (err.constraint === 'citas_pkey') {
            return res.status(409).json({ error: 'Esa cita ya existe' });
        }
        throw err;
    }
});

// PATCH /citas/:id/cancelar  (paciente dueño o su médico)
router.patch('/:id/cancelar', async (req, res) => {
    const cita = await buscarCita(req.params.id);
    if (!cita || !esDuenio(cita, req.usuario)) {
        return res.status(404).json({ error: 'Cita no encontrada' });
    }
    if (!['pendiente', 'confirmada'].includes(cita.estado)) {
        return res.status(400).json({ error: `No se puede cancelar una cita ${cita.estado}` });
    }

    await pool.query(`UPDATE citas SET estado = 'cancelada' WHERE id = $1`, [cita.id]);
    res.json(await buscarCita(cita.id));
});

// PATCH /citas/:id/confirmar  (solo el médico de la cita)
router.patch('/:id/confirmar', soloRol('medico'), async (req, res) => {
    const cita = await buscarCita(req.params.id);
    if (!cita || !esDuenio(cita, req.usuario)) {
        return res.status(404).json({ error: 'Cita no encontrada' });
    }
    if (cita.estado !== 'pendiente') {
        return res.status(400).json({ error: `No se puede confirmar una cita ${cita.estado}` });
    }

    await pool.query(`UPDATE citas SET estado = 'confirmada' WHERE id = $1`, [cita.id]);
    res.json(await buscarCita(cita.id));
});

// PATCH /citas/:id/reprogramar  { horario_id }  (solo el paciente dueño)
router.patch('/:id/reprogramar', soloRol('paciente'), async (req, res) => {
    const { horario_id } = req.body ?? {};
    if (!horario_id) {
        return res.status(400).json({ error: 'Falta el nuevo horario' });
    }

    const cita = await buscarCita(req.params.id);
    if (!cita || !esDuenio(cita, req.usuario)) {
        return res.status(404).json({ error: 'Cita no encontrada' });
    }
    if (!['pendiente', 'confirmada'].includes(cita.estado)) {
        return res.status(400).json({ error: `No se puede reprogramar una cita ${cita.estado}` });
    }

    const { rows: horarios } = await pool.query(
        'SELECT medico_id, fecha_hora, fecha_hora > now() AS futuro FROM horarios WHERE id = $1',
        [horario_id]
    );
    const nuevo = horarios[0];
    if (!nuevo) {
        return res.status(404).json({ error: 'Ese horario no existe' });
    }
    if (nuevo.medico_id !== cita.medico_id) {
        return res.status(400).json({ error: 'El nuevo horario debe ser del mismo médico' });
    }
    if (!nuevo.futuro) {
        return res.status(400).json({ error: 'Ese horario ya pasó' });
    }

  if (await tieneConflictoHorarioPaciente(req.usuario.perfilId, nuevo.fecha_hora, cita.id)) {
    return res.status(409).json({ error: 'Ya tienes otra cita agendada en esa misma fecha y hora' });
  }
    try {
        await pool.query(
            `UPDATE citas SET horario_id = $1, estado = 'pendiente' WHERE id = $2`,
            [horario_id, cita.id]
        );
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Ese horario ya fue reservado' });
        }
        throw err;
    }
    res.json(await buscarCita(cita.id));
});

module.exports = router;
