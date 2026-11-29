import { Platform } from 'react-native';
import { obtenerBD } from '../sqlite';

const CLAVE_WEB = 'medicitas_citas_local';
const leerWeb = () => { try { return JSON.parse(localStorage.getItem(CLAVE_WEB) || '[]'); } catch { return []; } };
const guardarWeb = (lista) => { try { localStorage.setItem(CLAVE_WEB, JSON.stringify(lista)); } catch {} };

export const CitaDAO = {
  async guardarLista(citas = []) {
    if (Platform.OS === 'web') return guardarWeb(citas);
    const db = await obtenerBD();
    const ahora = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM citas_local WHERE sincronizado = 1');
      for (const c of citas) {
        await db.runAsync(
          `INSERT OR REPLACE INTO citas_local
           (id, estado, motivo, paciente_id, horario_id, fecha_hora, sede, medico_id, medico, especialidad, paciente, paciente_dui, sincronizado, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
          [String(c.id), c.estado || 'pendiente', c.motivo ?? null, c.paciente_id ?? null, c.horario_id ?? null, c.fecha_hora ?? null, c.sede ?? null, c.medico_id ?? null, c.medico ?? null, c.especialidad ?? null, c.paciente ?? null, c.paciente_dui ?? null, ahora]
        );
      }
    });
  },
  async actualizarEstado(id, estado, sincronizado = 0) {
    if (Platform.OS === 'web') {
      return guardarWeb(leerWeb().map((c) => (String(c.id) === String(id) ? { ...c, estado } : c)));
    }
    const db = await obtenerBD();
    await db.runAsync('UPDATE citas_local SET estado = ?, sincronizado = ?, updated_at = ? WHERE id = ?', [estado, sincronizado ? 1 : 0, new Date().toISOString(), String(id)]);
  },
  async obtenerTodas() {
    if (Platform.OS === 'web') return leerWeb();
    const db = await obtenerBD();
    return db.getAllAsync('SELECT * FROM citas_local ORDER BY fecha_hora ASC');
  },
  async obtenerProximas() {
    const todas = await this.obtenerTodas();
    const ahora = Date.now();
    return todas.filter((c) => (c.estado === 'pendiente' || c.estado === 'confirmada') && (!c.fecha_hora || new Date(c.fecha_hora).getTime() > ahora));
  },
  async limpiar() {
    if (Platform.OS === 'web') return guardarWeb([]);
    const db = await obtenerBD();
    await db.runAsync('DELETE FROM citas_local');
  },
};
