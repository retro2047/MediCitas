import { Platform } from 'react-native';
import { obtenerBD } from '../sqlite';

const CLAVE_WEB = 'medicitas_registros_local';
const leerWeb = () => { try { return JSON.parse(localStorage.getItem(CLAVE_WEB) || '[]'); } catch { return []; } };
const guardarWeb = (lista) => { try { localStorage.setItem(CLAVE_WEB, JSON.stringify(lista)); } catch {} };

export const RegistroDAO = {
  async guardarLista(registros = []) {
    if (Platform.OS === 'web') return guardarWeb(registros);
    const db = await obtenerBD();
    const ahora = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM registros_local WHERE sincronizado = 1');
      for (const r of registros) {
        await db.runAsync(
          `INSERT OR REPLACE INTO registros_local
           (id, paciente_id, medico_id, cita_id, tipo, titulo, descripcion, resultado, origen, fecha, paciente, medico, sincronizado, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
          [String(r.id), r.paciente_id ?? null, r.medico_id ?? null, r.cita_id ?? null, r.tipo || 'consulta', r.titulo || '', r.descripcion ?? null, r.resultado ?? null, r.origen ?? null, r.fecha ?? null, r.paciente ?? null, r.medico ?? null, ahora]
        );
      }
    });
  },
  async guardarUno(r, sincronizado = 1) {
    if (Platform.OS === 'web') {
      const lista = leerWeb().filter((x) => String(x.id) !== String(r.id));
      lista.unshift(r);
      return guardarWeb(lista);
    }
    const db = await obtenerBD();
    await db.runAsync(
      `INSERT OR REPLACE INTO registros_local
       (id, paciente_id, medico_id, cita_id, tipo, titulo, descripcion, resultado, origen, fecha, paciente, medico, sincronizado, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [String(r.id), r.paciente_id ?? null, r.medico_id ?? null, r.cita_id ?? null, r.tipo || 'consulta', r.titulo || '', r.descripcion ?? null, r.resultado ?? null, r.origen ?? null, r.fecha ?? new Date().toISOString().slice(0, 10), r.paciente ?? null, r.medico ?? null, sincronizado ? 1 : 0, new Date().toISOString()]
    );
  },
  async obtenerTodos(tipo = null) {
    if (Platform.OS === 'web') {
      const lista = leerWeb();
      return tipo && tipo !== 'todos' ? lista.filter((r) => r.tipo === tipo) : lista;
    }
    const db = await obtenerBD();
    if (tipo && tipo !== 'todos') {
      return db.getAllAsync('SELECT * FROM registros_local WHERE tipo = ? ORDER BY fecha DESC, updated_at DESC', [tipo]);
    }
    return db.getAllAsync('SELECT * FROM registros_local ORDER BY fecha DESC, updated_at DESC');
  },
  async obtenerPorPaciente(pacienteId) {
    if (Platform.OS === 'web') return leerWeb().filter((r) => String(r.paciente_id) === String(pacienteId));
    const db = await obtenerBD();
    return db.getAllAsync('SELECT * FROM registros_local WHERE paciente_id = ? ORDER BY fecha DESC, updated_at DESC', [String(pacienteId)]);
  },
  // El expediente de un paciente, tal como viene del servidor. Primero se quitan las notas ya
  // sincronizadas de ese paciente, para que una nota eliminada no siga apareciendo sin conexión.
  async reemplazarPorPaciente(pacienteId, registros = []) {
    if (Platform.OS === 'web') {
      const resto = leerWeb().filter((r) => String(r.paciente_id) !== String(pacienteId) || r.sincronizado === 0);
      return guardarWeb([...registros, ...resto]);
    }
    const db = await obtenerBD();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM registros_local WHERE paciente_id = ? AND sincronizado = 1', [String(pacienteId)]);
      for (const r of registros) await this.guardarUno(r, 1);
    });
  },
  async eliminar(id) {
    if (Platform.OS === 'web') return guardarWeb(leerWeb().filter((r) => String(r.id) !== String(id)));
    const db = await obtenerBD();
    await db.runAsync('DELETE FROM registros_local WHERE id = ?', [String(id)]);
  },
  async limpiar() {
    if (Platform.OS === 'web') return guardarWeb([]);
    const db = await obtenerBD();
    await db.runAsync('DELETE FROM registros_local');
  },
};
