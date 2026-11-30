require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const authRoutes = require('./routes/auth');
const medicosRoutes = require('./routes/medicos');
const citasRoutes = require('./routes/citas');
const historialRoutes = require('./routes/historial');
const adminRoutes = require('./routes/admin');

const app = express();
// Caddy está delante: así Express sabe que la petición original llegó por HTTPS
app.set('trust proxy', 1);
app.use(cors());
// Límite de 6 MB: la foto de perfil viaja dentro del JSON (en base64)
app.use(express.json({ limit: '6mb' }));

// Archivos públicos (imágenes de los avisos): /imagenes/avisos/vacunacion.jpg
app.use('/imagenes', express.static(path.join(__dirname, '..', 'public')));

app.get('/salud', async (req, res) => {
    const { rows } = await pool.query('SELECT now() AS hora');
    res.json({ estado: 'ok', hora_bd: rows[0].hora });
});

app.get('/especialidades', async (req, res) => {
    const { rows } = await pool.query('SELECT id, nombre FROM especialidades ORDER BY nombre');
    res.json(rows);
});
// Avisos vigentes para la pantalla de Inicio
app.get('/avisos', async (req, res) => {
    const { rows } = await pool.query(
        `SELECT id, titulo, descripcion, etiqueta, imagen_url, vigente_hasta
        FROM avisos
        WHERE vigente_hasta IS NULL OR vigente_hasta >= CURRENT_DATE
        ORDER BY created_at DESC`
    );
    res.json(rows);
});

app.use('/auth', authRoutes);
app.use('/medicos', medicosRoutes);
app.use('/citas', citasRoutes);
app.use('/historial', historialRoutes);
app.use('/admin', adminRoutes);

// Manejador de errores: atrapa cualquier error que no se manejó en las rutas
app.use((err, req, res, next) => {
    if (err.code === '22P02') {
        return res.status(400).json({ error: 'Identificador con formato inválido' });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ error: 'La imagen es demasiado grande (máximo 4 MB)' });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
    }
    if (err.code === '23503') {
        return res.status(400).json({ error: 'Hace referencia a un registro que no existe' });
    }
    if (err.code === '22007' || err.code === '22008') {
        return res.status(400).json({ error: 'La fecha no es válida' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));
