const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { verificarToken, soloRol } = require('../middleware/auth');

const router = express.Router();

// TODAS las rutas de este archivo exigen sesión iniciada y rol admin
router.use(verificarToken, soloRol('admin'));

const CARPETA_IMAGENES = path.join(__dirname, '..', '..', 'public', 'avisos');
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

// ------------------------------------------------------------------ AVISOS

// Revisa los datos de un aviso. Devuelve { error } o { valores } en el orden del SQL.
function validarAviso(body = {}) {
    const titulo = String(body.titulo || '').trim();
    const descripcion = String(body.descripcion || '').trim() || null;
    const etiqueta = String(body.etiqueta || '').trim() || null;
    const imagenUrl = String(body.imagen_url || '').trim() || null;
    const vigenteHasta = String(body.vigente_hasta || '').trim() || null;

    if (!titulo) return { error: 'El título es obligatorio' };
    if (titulo.length > 120) return { error: 'El título no puede pasar de 120 caracteres' };
    if (etiqueta && etiqueta.length > 40) return { error: 'La etiqueta no puede pasar de 40 caracteres' };
    if (vigenteHasta && !FECHA.test(vigenteHasta)) return { error: 'La fecha debe tener el formato AAAA-MM-DD' };
    if (imagenUrl && !/^https?:\/\//.test(imagenUrl)) return { error: 'La imagen debe ser una dirección http(s)' };

    return { valores: [titulo, descripcion, etiqueta, imagenUrl, vigenteHasta] };
}

// Todos los avisos, también los vencidos (los pacientes solo ven los vigentes)
router.get('/avisos', async (req, res) => {
    const { rows } = await pool.query(
        `SELECT id, titulo, descripcion, etiqueta, imagen_url, vigente_hasta,
                (vigente_hasta IS NULL OR vigente_hasta >= CURRENT_DATE) AS vigente
        FROM avisos
        ORDER BY created_at DESC`
    );
    res.json(rows);
});

router.post('/avisos', async (req, res) => {
    const { error, valores } = validarAviso(req.body);
    if (error) return res.status(400).json({ error });

    const { rows } = await pool.query(
        `INSERT INTO avisos (titulo, descripcion, etiqueta, imagen_url, vigente_hasta)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, titulo, descripcion, etiqueta, imagen_url, vigente_hasta`,
        valores
    );
    res.status(201).json(rows[0]);
});

router.put('/avisos/:id', async (req, res) => {
    const { error, valores } = validarAviso(req.body);
    if (error) return res.status(400).json({ error });

    const { rows } = await pool.query(
        `UPDATE avisos
        SET titulo = $1, descripcion = $2, etiqueta = $3, imagen_url = $4, vigente_hasta = $5
        WHERE id = $6
        RETURNING id, titulo, descripcion, etiqueta, imagen_url, vigente_hasta`,
        [...valores, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Aviso no encontrado' });
    res.json(rows[0]);
});

router.delete('/avisos/:id', async (req, res) => {
    const { rowCount } = await pool.query('DELETE FROM avisos WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Aviso no encontrado' });
    res.json({ mensaje: 'Aviso eliminado' });
});

// Imágenes que hay en backend/public/avisos, para elegir una en el formulario
router.get('/imagenes', async (req, res) => {
    const archivos = await fs.readdir(CARPETA_IMAGENES).catch(() => []);
    const base = `${req.protocol}://${req.get('host')}/imagenes/avisos/`;
    res.json(
        archivos
            .filter((nombre) => /\.(jpe?g|png|webp)$/i.test(nombre))
            .map((nombre) => ({ nombre, url: base + encodeURIComponent(nombre) }))
    );
});

// ------------------------------------------------------------------ MÉDICOS

router.get('/medicos', async (req, res) => {
    const { rows } = await pool.query(
        `SELECT m.id, m.nombre, m.carnet, e.nombre AS especialidad,
                (m.usuario_id IS NOT NULL) AS tiene_cuenta,
                (SELECT count(*)::int FROM horarios h
                  WHERE h.medico_id = m.id AND h.fecha_hora > now()) AS horarios_futuros
        FROM medicos m
        JOIN especialidades e ON e.id = m.especialidad_id
        ORDER BY m.nombre`
    );
    res.json(rows);
});

// Registra un médico nuevo en la clínica y le crea horarios para los próximos 30 días.
// Después, el médico crea su cuenta en la app con su carnet (como los precargados).
router.post('/medicos', async (req, res) => {
    const nombre = String(req.body?.nombre || '').trim();
    const carnet = String(req.body?.carnet || '').trim().toUpperCase();
    const fechaNacimiento = String(req.body?.fecha_nacimiento || '').trim();
    const especialidadId = Number(req.body?.especialidad_id);
    const sede = String(req.body?.sede || '').trim() || 'Sede Central, Planta Baja';

    if (!nombre || !carnet || !fechaNacimiento || !especialidadId) {
        return res.status(400).json({ error: 'Nombre, carnet, fecha de nacimiento y especialidad son obligatorios' });
    }
    if (!FECHA.test(fechaNacimiento)) {
        return res.status(400).json({ error: 'La fecha de nacimiento debe tener el formato AAAA-MM-DD' });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const resMedico = await client.query(
            `INSERT INTO medicos (carnet, nombre, fecha_nacimiento, especialidad_id)
            VALUES ($1, $2, $3, $4)
            RETURNING id, nombre, carnet`,
            [carnet, nombre, fechaNacimiento, especialidadId]
        );
        const medico = resMedico.rows[0];

        // Lunes a viernes, desde mañana hasta dentro de 30 días, seis horarios por día
        const resHorarios = await client.query(
            `INSERT INTO horarios (medico_id, fecha_hora, sede)
            SELECT $1, (d::date + h) AT TIME ZONE 'America/El_Salvador', $2
            FROM generate_series((CURRENT_DATE + 1)::timestamp, (CURRENT_DATE + 30)::timestamp, interval '1 day') AS d
            CROSS JOIN unnest(ARRAY['08:00', '09:00', '10:00', '11:00', '14:00', '15:00']::time[]) AS h
            WHERE extract(isodow FROM d) BETWEEN 1 AND 5`,
            [medico.id, sede]
        );

        await client.query('COMMIT');
        res.status(201).json({ ...medico, horarios: resHorarios.rowCount });
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Ya existe un médico con ese carnet' });
        }
        throw err; // el manejador de errores de index.js responde
    } finally {
        client.release();
    }
});

// ------------------------------------------------------------------ USUARIOS

// Pacientes y médicos con cuenta (los administradores no se listan)
router.get('/usuarios', async (req, res) => {
    const { rows } = await pool.query(
        `SELECT u.id, u.usuario, u.rol, u.correo,
                COALESCE(p.nombre, m.nombre) AS nombre, p.dui, m.carnet
        FROM usuarios u
        LEFT JOIN pacientes p ON p.usuario_id = u.id
        LEFT JOIN medicos   m ON m.usuario_id = u.id
        WHERE u.rol <> 'admin'
        ORDER BY u.rol, nombre`
    );
    res.json(rows);
});

// Restablecer la contraseña de un paciente o médico que la olvidó
router.patch('/usuarios/:id/password', async (req, res) => {
    const passwordNueva = req.body?.passwordNueva;
    if (typeof passwordNueva !== 'string' || passwordNueva.length < 8) {
        return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres' });
    }

    const hash = await bcrypt.hash(passwordNueva, 10);
    const { rowCount } = await pool.query(
        `UPDATE usuarios SET password_hash = $1 WHERE id = $2 AND rol <> 'admin'`,
        [hash, req.params.id]
    );
    if (rowCount === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ mensaje: 'Contraseña restablecida' });
});

module.exports = router;
