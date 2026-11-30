import { Platform } from 'react-native';

let dbPromesa = null;

export async function obtenerBD() {
  if (Platform.OS === 'web') return null;

  if (!dbPromesa) {
    dbPromesa = (async () => {
      const SQLite = await import('expo-sqlite');
      const db = await SQLite.openDatabaseAsync('medicitas.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS citas_local (
          id TEXT PRIMARY KEY NOT NULL,
          estado TEXT NOT NULL,
          motivo TEXT,
          paciente_id TEXT,
          horario_id TEXT,
          fecha_hora TEXT,
          sede TEXT,
          medico_id INTEGER,
          medico TEXT,
          especialidad TEXT,
          paciente TEXT,
          paciente_dui TEXT,
          sincronizado INTEGER NOT NULL DEFAULT 1,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS registros_local (
          id TEXT PRIMARY KEY NOT NULL,
          paciente_id TEXT,
          medico_id INTEGER,
          cita_id TEXT,
          tipo TEXT NOT NULL,
          titulo TEXT NOT NULL,
          descripcion TEXT,
          resultado TEXT,
          origen TEXT,
          fecha TEXT,
          paciente TEXT,
          medico TEXT,
          sincronizado INTEGER NOT NULL DEFAULT 1,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS avisos_local (
          id INTEGER PRIMARY KEY NOT NULL,
          titulo TEXT NOT NULL,
          descripcion TEXT,
          etiqueta TEXT,
          imagen_url TEXT,
          vigente_hasta TEXT,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS pacientes_local (
          id TEXT PRIMARY KEY NOT NULL,
          nombre TEXT NOT NULL,
          dui TEXT,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS cola_sync (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          metodo TEXT NOT NULL,
          ruta TEXT NOT NULL,
          payload TEXT,
          creado_en TEXT NOT NULL,
          intentos INTEGER NOT NULL DEFAULT 0,
          ultimo_error TEXT
        );
      `);
      return db;
    })();
  }
  return dbPromesa;
}
