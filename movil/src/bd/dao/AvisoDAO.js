import { Platform } from 'react-native';
import { obtenerBD } from '../sqlite';

const CLAVE_WEB = 'medicitas_avisos_local';

export const AvisoDAO = {
  async guardarLista(avisos = []) {
    if (Platform.OS === 'web') { try { localStorage.setItem(CLAVE_WEB, JSON.stringify(avisos)); } catch {} return; }
    const db = await obtenerBD();
    const ahora = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM avisos_local');
      for (const a of avisos) {
        await db.runAsync(
          'INSERT OR REPLACE INTO avisos_local (id, titulo, descripcion, etiqueta, imagen_url, vigente_hasta, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [a.id, a.titulo, a.descripcion ?? null, a.etiqueta ?? null, a.imagen_url ?? null, a.vigente_hasta ?? null, ahora]
        );
      }
    });
  },
  async obtenerTodos() {
    if (Platform.OS === 'web') { try { return JSON.parse(localStorage.getItem(CLAVE_WEB) || '[]'); } catch { return []; } }
    const db = await obtenerBD();
    return db.getAllAsync('SELECT * FROM avisos_local ORDER BY id DESC');
  },
  async limpiar() {
    if (Platform.OS === 'web') { try { localStorage.removeItem(CLAVE_WEB); } catch {} return; }
    const db = await obtenerBD();
    await db.runAsync('DELETE FROM avisos_local');
  },
};
