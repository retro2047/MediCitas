const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { verificarToken } = require('../middleware/auth');
const jwt = require('jsonwebtoken');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

// Carpeta donde se guardan las fotos de perfil (se sirven en /imagenes/fotos/...)
const CARPETA_FOTOS = path.join(__dirname, '..', '..', 'public', 'fotos');

const router = express.Router();

router.post('/registro/paciente', async (req, res) => {
    const { usuario, password, dui, nombre, fecha_nacimiento, correo, telefono } = req.body ?? {};

    // 1. Validar antes de tocar la base
    if (!usuario || !password || !dui || !nombre || !fecha_nacimiento) {
        return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }
    if (!/^[0-9]{8}-[0-9]$/.test(dui)) {
        return res.status(400).json({ error: 'El DUI debe tener el formato 00000000-0' });
    }

    // 2. Cifrar la contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // 3. Guardar usuario y paciente en una sola transacción
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

    const resUsuario = await client.query(
        `INSERT INTO usuarios (usuario, correo, password_hash, rol)
        VALUES ($1, $2, $3, 'paciente')
        RETURNING id`,
        [usuario, correo || null, passwordHash]
    );
    const usuarioId = resUsuario.rows[0].id;

    const resPaciente = await client.query(
        `INSERT INTO pacientes (usuario_id, dui, nombre, fecha_nacimiento, telefono)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, nombre, dui`,
        [usuarioId, dui, nombre, fecha_nacimiento, telefono || null]
    );

    await client.query('COMMIT');

    res.status(201).json({
        mensaje: 'Paciente registrado',
        usuario,
        paciente: resPaciente.rows[0],
    });
    } catch (err) {
    await client.query('ROLLBACK');

    if (err.code === '23505') {
        const mensajes = {
            usuarios_usuario_key: 'Ese nombre de usuario ya está en uso',
            usuarios_correo_key: 'Ese correo ya está registrado',
            pacientes_dui_key: 'Ya existe una cuenta con ese DUI',
        };
        return res.status(409).json({ error: mensajes[err.constraint] || 'El registro ya existe' });
    }

    if (err.code === '22007' || err.code === '22008') {
        return res.status(400).json({ error: 'La fecha de nacimiento no es válida (usa AAAA-MM-DD)' });
    }

    console.error(err);
        res.status(500).json({ error: 'Error interno del servidor' });
    } finally {
        client.release();
    }
});

router.post('/registro/medico', async (req, res) => {
    const { usuario, password, carnet, correo } = req.body ?? {};

    if (!usuario || !password || !carnet) {
        return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Buscar el médico precargado y bloquear su fila
        const resMedico = await client.query(
        'SELECT id, nombre, usuario_id FROM medicos WHERE carnet = $1 FOR UPDATE',
        [carnet]
    );
    const medico = resMedico.rows[0];

    if (!medico) {
        await client.query('ROLLBACK');
        return res.status(403).json({ error: 'Ese carnet no está registrado en la clínica' });
    }
    if (medico.usuario_id) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'Ese médico ya tiene una cuenta' });
    }

    // 2. Crear su usuario
    const resUsuario = await client.query(
        `INSERT INTO usuarios (usuario, correo, password_hash, rol)
        VALUES ($1, $2, $3, 'medico')
        RETURNING id`,
        [usuario, correo || null, passwordHash]
    );

    // 3. Vincular el usuario al médico
    await client.query('UPDATE medicos SET usuario_id = $1 WHERE id = $2', [
        resUsuario.rows[0].id,
        medico.id,
    ]);

    await client.query('COMMIT');

    res.status(201).json({
        mensaje: 'Médico registrado',
        usuario,
        medico: { id: medico.id, nombre: medico.nombre, carnet },
    });
    } catch (err) {
    await client.query('ROLLBACK');

    if (err.code === '23505') {
        const mensajes = {
        usuarios_usuario_key: 'Ese nombre de usuario ya está en uso',
        usuarios_correo_key: 'Ese correo ya está registrado',
        };
        return res.status(409).json({ error: mensajes[err.constraint] || 'El registro ya existe' });
    }

    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
    } finally {
        client.release();
    }
});

router.post('/login', async (req, res) => {
    const { usuario, password } = req.body ?? {};

    if (!usuario || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son obligatorios' });
    }

    const { rows } = await pool.query(
    `SELECT u.id, u.password_hash, u.rol,
            p.id AS paciente_id, p.nombre AS nombre_paciente,
            m.id AS medico_id,   m.nombre AS nombre_medico
        FROM usuarios u
        LEFT JOIN pacientes p ON p.usuario_id = u.id
        LEFT JOIN medicos   m ON m.usuario_id = u.id
        WHERE u.usuario = $1`,
    [usuario]
    );
    const cuenta = rows[0];

    const passwordCorrecta = cuenta && (await bcrypt.compare(String(password), cuenta.password_hash));
    if (!passwordCorrecta) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    // El admin no tiene perfil de paciente ni de médico: perfilId queda en null
    const perfiles = {
        paciente: { perfilId: cuenta.paciente_id, nombre: cuenta.nombre_paciente },
        medico: { perfilId: cuenta.medico_id, nombre: cuenta.nombre_medico },
        admin: { perfilId: null, nombre: 'Administrador' },
    };
    const { perfilId, nombre } = perfiles[cuenta.rol];

    const token = jwt.sign(
    { sub: cuenta.id, rol: cuenta.rol, perfilId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
    );

    res.json({ token, rol: cuenta.rol, perfilId, nombre });
});

router.get('/perfil', verificarToken, async (req, res) => {
    const { sub, rol } = req.usuario;

    if (rol === 'admin') {
        const { rows } = await pool.query('SELECT usuario, correo FROM usuarios WHERE id = $1', [sub]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Perfil no encontrado' });
        }
        return res.json({ rol, nombre: 'Administrador', ...rows[0] });
    }

    const consulta = rol === 'paciente'
    ? `SELECT p.nombre, p.dui, p.telefono, u.correo, u.notificaciones, u.foto_url,
                date_part('year', age(p.fecha_nacimiento))::int AS edad
        FROM pacientes p JOIN usuarios u ON u.id = p.usuario_id
        WHERE u.id = $1`
    : `SELECT m.nombre, m.carnet, e.nombre AS especialidad, u.correo, u.notificaciones, u.foto_url,
                date_part('year', age(m.fecha_nacimiento))::int AS edad
        FROM medicos m
        JOIN usuarios u ON u.id = m.usuario_id
        JOIN especialidades e ON e.id = m.especialidad_id
        WHERE u.id = $1`;

    const { rows } = await pool.query(consulta, [sub]);
    if (rows.length === 0) {
        return res.status(404).json({ error: 'Perfil no encontrado' });
    }
    res.json({ rol, ...rows[0] });
});
router.patch('/correo', verificarToken, async (req, res) => {
  const correo = (req.body.correo || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return res.status(400).json({ error: 'Ingresa un correo electrónico válido' });
  }
  try {
    await pool.query('UPDATE usuarios SET correo = $1 WHERE id = $2', [correo, req.usuario.sub]);
    res.json({ mensaje: 'Correo actualizado correctamente', correo });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ese correo electrónico ya está registrado en otra cuenta' });
    }
    throw err;
  }
});

router.patch('/password', verificarToken, async (req, res) => {
  const { passwordActual, passwordNueva } = req.body;
  if (!passwordActual || !passwordNueva) {
    return res.status(400).json({ error: 'Debes ingresar la contraseña actual y la nueva' });
  }
  if (passwordNueva.length < 8) {
    return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres' });
  }
  const { rows } = await pool.query('SELECT password_hash FROM usuarios WHERE id = $1', [req.usuario.sub]);
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  const coincide = await bcrypt.compare(passwordActual, rows[0].password_hash);
  if (!coincide) {
    return res.status(401).json({ error: 'La contraseña actual es incorrecta' });
  }
  const hash = await bcrypt.hash(passwordNueva, 10);
  await pool.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [hash, req.usuario.sub]);
  res.json({ mensaje: 'Contraseña actualizada correctamente' });
});

router.patch('/telefono', verificarToken, async (req, res) => {
  const { sub, rol } = req.usuario;
  if (rol !== 'paciente') {
    return res.status(403).json({ error: 'Solo los pacientes pueden actualizar su teléfono aquí' });
  }
  const telefono = (req.body.telefono || '').trim();
  if (telefono.length < 8 || telefono.length > 15) {
    return res.status(400).json({ error: 'El teléfono debe tener entre 8 y 15 caracteres' });
  }
  await pool.query('UPDATE pacientes SET telefono = $1 WHERE usuario_id = $2', [telefono, sub]);
  res.json({ mensaje: 'Teléfono actualizado correctamente', telefono });
});

// Reconoce el tipo de imagen por sus primeros bytes (no confía en lo que diga el cliente)
function tipoDeImagen(buffer) {
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return 'jpg';
  if (buffer.slice(0, 4).toString('hex') === '89504e47') return 'png';
  if (buffer.slice(0, 4).toString() === 'RIFF' && buffer.slice(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

// Borra la foto anterior del disco, solo si es una de nuestra carpeta
async function borrarFotoAnterior(usuarioId) {
  const { rows } = await pool.query('SELECT foto_url FROM usuarios WHERE id = $1', [usuarioId]);
  const anterior = rows[0]?.foto_url;
  if (anterior && anterior.includes('/imagenes/fotos/')) {
    await fs.unlink(path.join(CARPETA_FOTOS, path.basename(anterior))).catch(() => {});
  }
}

// PUT /auth/foto  { imagen: "<base64>" }  → guarda la foto de perfil del paciente o médico
router.put('/foto', verificarToken, async (req, res) => {
  if (req.usuario.rol === 'admin') {
    return res.status(403).json({ error: 'La cuenta de administrador no usa foto de perfil' });
  }
  const base64 = String(req.body?.imagen || '').replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(base64, 'base64');
  const tipo = tipoDeImagen(buffer);
  if (!tipo) {
    return res.status(400).json({ error: 'El archivo no es una imagen válida (JPG, PNG o WEBP)' });
  }
  if (buffer.length > 4 * 1024 * 1024) {
    return res.status(413).json({ error: 'La imagen es demasiado grande (máximo 4 MB)' });
  }

  // Nombre aleatorio: nadie puede adivinar la dirección de la foto de otro usuario
  const nombre = `${crypto.randomUUID()}.${tipo}`;
  await fs.mkdir(CARPETA_FOTOS, { recursive: true });
  await fs.writeFile(path.join(CARPETA_FOTOS, nombre), buffer);
  await borrarFotoAnterior(req.usuario.sub);

  const fotoUrl = `${req.protocol}://${req.get('host')}/imagenes/fotos/${nombre}`;
  await pool.query('UPDATE usuarios SET foto_url = $1 WHERE id = $2', [fotoUrl, req.usuario.sub]);
  res.json({ mensaje: 'Foto de perfil actualizada', foto_url: fotoUrl });
});

// DELETE /auth/foto  → quita la foto y vuelve a mostrar las iniciales
router.delete('/foto', verificarToken, async (req, res) => {
  await borrarFotoAnterior(req.usuario.sub);
  await pool.query('UPDATE usuarios SET foto_url = NULL WHERE id = $1', [req.usuario.sub]);
  res.json({ mensaje: 'Foto de perfil eliminada' });
});

module.exports = router;
