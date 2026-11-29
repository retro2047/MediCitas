import { Platform } from 'react-native';
import { obtenerBD } from '../sqlite';

const CLAVE_WEB = 'medicitas_cola_sync';
const leerWeb = () => { try { return JSON.parse(localStorage.getItem(CLAVE_WEB) || '[]'); } catch { return []; } };
const guardarWeb = (lista) => { try { localStorage.setItem(CLAVE_WEB, JSON.stringify(lista)); } catch {} };

export const ColaSyncDAO = {
  async encolar(metodo, ruta, payload = null) {
    const ahora = new Date().toISOString();
    if (Platform.OS === 'web') {
      const lista = leerWeb();
      const item = { id: Date.now(), metodo, ruta, payload: payload ? JSON.stringify(payload) : null, creado_en: ahora, intentos: 0, ultimo_error: null };
      lista.push(item);
      guardarWeb(lista);
      return item;
    }
    const db = await obtenerBD();
    const res = await db.runAsync('INSERT INTO cola_sync (metodo, ruta, payload, creado_en) VALUES (?, ?, ?, ?)', [metodo, ruta, payload ? JSON.stringify(payload) : null, ahora]);
    return { id: res.lastInsertRowId, metodo, ruta, payload };
  },
  async obtenerPendientes() {
    if (Platform.OS === 'web') return leerWeb();
    const db = await obtenerBD();
    return db.getAllAsync('SELECT * FROM cola_sync ORDER BY id ASC');
  },
  async contarPendientes() {
    const lista = await this.obtenerPendientes();
    return lista.length;
  },
  async marcarEnviado(id) {
    if (Platform.OS === 'web') return guardarWeb(leerWeb().filter((x) => x.id !== id));
    const db = await obtenerBD();
    await db.runAsync('DELETE FROM cola_sync WHERE id = ?', [id]);
  },
  async registrarError(id, mensaje) {
    if (Platform.OS === 'web') {
      return guardarWeb(leerWeb().map((x) => (x.id === id ? { ...x, intentos: (x.intentos || 0) + 1, ultimo_error: mensaje } : x)));
    }
    const db = await obtenerBD();
    await db.runAsync('UPDATE cola_sync SET intentos = intentos + 1, ultimo_error = ? WHERE id = ?', [mensaje, id]);
  },
  async limpiar() {
    if (Platform.OS === 'web') return guardarWeb([]);
    const db = await obtenerBD();
    await db.runAsync('DELETE FROM cola_sync');
  },
};
