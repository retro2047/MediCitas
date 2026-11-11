const express = require('express');
const pool = require('../db');

const router = express.Router();

// GET /medicos?especialidad_id=1
router.get('/', async (req, res) => {
    const especialidadId = req.query.especialidad_id || null;

    const { rows } = await pool.query(
        `SELECT m.id, m.nombre, e.id AS especialidad_id, e.nombre AS especialidad
        FROM medicos m
        JOIN especialidades e ON e.id = m.especialidad_id
        WHERE $1::int IS NULL OR m.especialidad_id = $1
        ORDER BY m.nombre`,
        [especialidadId]
    );
    res.json(rows);
});

// GET /medicos/1/horarios
router.get('/:id/horarios', async (req, res) => {
    const { rows } = await pool.query(
        `SELECT h.id, h.fecha_hora, h.sede
        FROM horarios h
        WHERE h.medico_id = $1
        AND h.fecha_hora > now()
        AND NOT EXISTS (
        SELECT 1 FROM citas c
        WHERE c.horario_id = h.id AND c.estado <> 'cancelada'
        )
        ORDER BY h.fecha_hora
        LIMIT 20`,
        [req.params.id]
    );
    res.json(rows);
});

module.exports = router;