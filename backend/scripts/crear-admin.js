// Crea la cuenta de administrador (o le cambia la contraseña si ya existe).
// Uso, desde la carpeta backend:  node scripts/crear-admin.js
require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

async function main() {
    // Se pregunta en pantalla para que la contraseña no quede guardada en el historial de comandos
    const rl = readline.createInterface({ input: process.stdin });
    const lineas = rl[Symbol.asyncIterator]();
    async function preguntar(texto) {
        process.stdout.write(texto);
        const { value } = await lineas.next();
        return value ?? '';
    }
    const usuario = (await preguntar('Usuario del administrador: ')).trim();
    const password = await preguntar('Contraseña (mínimo 8 caracteres): ');
    rl.close();

    if (!usuario || password.length < 8) {
        console.error('Falta el usuario o la contraseña tiene menos de 8 caracteres.');
        process.exitCode = 1;
        return;
    }

    const hash = await bcrypt.hash(password, 10);
    const { rowCount } = await pool.query(
        `INSERT INTO usuarios (usuario, password_hash, rol)
        VALUES ($1, $2, 'admin')
        ON CONFLICT (usuario) DO UPDATE SET password_hash = EXCLUDED.password_hash
        WHERE usuarios.rol = 'admin'`,
        [usuario, hash]
    );

    if (rowCount === 0) {
        console.error(`"${usuario}" ya existe y es un paciente o médico. Elige otro nombre.`);
        process.exitCode = 1;
    } else {
        console.log(`Administrador "${usuario}" listo.`);
    }
}

main()
    .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
