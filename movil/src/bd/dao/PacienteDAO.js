import { Platform } from 'react-native';
import { obtenerBD } from '../sqlite';

const CLAVE_WEB = 'medicitas_pacientes_local';

// Pacientes del médico (pestaña Pacientes), guardados para verlos sin conexión
export const PacienteDAO = {
  async guardarLista(pacientes = []) {
    if (Platform.OS === 'web') { try { localStorage.setItem(CLAVE_WEB, JSON.stringify(pacientes)); } catch {} return; }
    const db = await obtenerBD();
    const ahora = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM pacientes_local');
      for (const p of pacientes) {
        await db.runAsync(
          'INSERT OR REPLACE INTO pacientes_local (id, nombre, dui, updated_at) VALUES (?, ?, ?, ?)',
          [String(p.id), p.nombre ?? '', p.dui ?? null, ahora]
        );
      }
    });
  },
  async obtenerTodos() {
    if (Platform.OS === 'web') { try { return JSON.parse(localStorage.getItem(CLAVE_WEB) || '[]'); } catch { return []; } }
    const db = await obtenerBD();
    return db.getAllAsync('SELECT id, nombre, dui FROM pacientes_local ORDER BY nombre');
  },
  async limpiar() {
    if (Platform.OS === 'web') { try { localStorage.removeItem(CLAVE_WEB); } catch {} return; }
    const db = await obtenerBD();
    await db.runAsync('DELETE FROM pacientes_local');
  },
};
