require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const authRoutes = require('./routes/auth');
const medicosRoutes = require('./routes/medicos');
const citasRoutes = require('./routes/citas');
const historialRoutes = require('./routes/historial');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/salud', async (req, res) => {
    const { rows } = await pool.query('SELECT now() AS hora');
    res.json({ estado: 'ok', hora_bd: rows[0].hora });
});

app.get('/especialidades', async (req, res) => {
    const { rows } = await pool.query('SELECT id, nombre FROM especialidades ORDER BY nombre');
    res.json(rows);
});

app.use('/auth', authRoutes);
app.use('/medicos', medicosRoutes);
app.use('/citas', citasRoutes);
app.use('/historial', historialRoutes);

// Manejador de errores: atrapa cualquier error que no se manejó en las rutas
app.use((err, req, res, next) => {
    if (err.code === '22P02') {
        return res.status(400).json({ error: 'Identificador con formato inválido' });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
    }
    if (err.code === '23503') {
        return res.status(400).json({ error: 'Hace referencia a un registro que no existe' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));