import { pedir } from './api';
import { CitaDAO } from '../bd/dao/CitaDAO';
import { RegistroDAO } from '../bd/dao/RegistroDAO';
import { AvisoDAO } from '../bd/dao/AvisoDAO';
import { PacienteDAO } from '../bd/dao/PacienteDAO';
import { ColaSyncDAO } from '../bd/dao/ColaSyncDAO';

const esErrorDeRed = (err) => !err?.status;
const generarIdLocal = () => 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);

// UUID v4 generado en el teléfono. Una nota creada sin conexión usa este id en SQLite Y en la cola,
// así la API la guarda con el MISMO id: al sincronizar no queda una copia local y otra del servidor.
const generarUUID = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

// Evita que dos sincronizaciones corran a la vez (al volver la red se disparan varias)
let sincronizacionEnCurso = null;

async function leerCachePorRuta(ruta) {
  if (ruta.startsWith('/citas?proximas=1')) return CitaDAO.obtenerProximas();
  if (ruta.startsWith('/citas')) return CitaDAO.obtenerTodas();
  // Lista de pacientes del médico (va antes que '/historial', que es la lista de notas)
  if (ruta === '/historial/pacientes') return PacienteDAO.obtenerTodos();
  if (ruta.startsWith('/historial/pacientes/')) {
    return RegistroDAO.obtenerPorPaciente(ruta.replace('/historial/pacientes/', '').split('?')[0]);
  }
  if (ruta.startsWith('/historial')) {
    const match = ruta.match(/tipo=([^&]+)/);
    return RegistroDAO.obtenerTodos(match ? decodeURIComponent(match[1]) : null);
  }
  if (ruta.startsWith('/avisos')) return AvisoDAO.obtenerTodos();
  return null;
}

async function guardarCachePorRuta(ruta, datos) {
  if (!Array.isArray(datos)) return;
  if (ruta.startsWith('/citas')) await CitaDAO.guardarLista(datos);
  else if (ruta === '/historial/pacientes') await PacienteDAO.guardarLista(datos);
  else if (ruta.startsWith('/historial/pacientes/')) {
    await RegistroDAO.reemplazarPorPaciente(ruta.replace('/historial/pacientes/', '').split('?')[0], datos);
  } else if (ruta.startsWith('/historial') && !ruta.includes('tipo=')) {
    await RegistroDAO.guardarLista(datos);
  } else if (ruta.startsWith('/avisos')) {
    await AvisoDAO.guardarLista(datos);
  }
}

async function aplicarMutacionLocal(metodo, ruta, body) {
  const mConfirmar = ruta.match(/^\/citas\/([^/]+)\/confirmar$/);
  if (metodo === 'PATCH' && mConfirmar) {
    await CitaDAO.actualizarEstado(mConfirmar[1], 'confirmada', 0);
    return { id: mConfirmar[1], estado: 'confirmada', offline: true };
  }
  const mCancelar = ruta.match(/^\/citas\/([^/]+)\/cancelar$/);
  if (metodo === 'PATCH' && mCancelar) {
    await CitaDAO.actualizarEstado(mCancelar[1], 'cancelada', 0);
    return { id: mCancelar[1], estado: 'cancelada', offline: true };
  }
  if (metodo === 'POST' && ruta === '/historial') {
    const notaLocal = {
      id: body?.id || generarIdLocal(),
      paciente_id: body?.paciente_id ?? null,
      tipo: body?.tipo || 'consulta',
      titulo: body?.titulo || '',
      descripcion: body?.descripcion || '',
      resultado: body?.resultado || null,
      fecha: new Date().toISOString().slice(0, 10),
      offline: true,
    };
    await RegistroDAO.guardarUno(notaLocal, 0);
    return notaLocal;
  }
  const mEliminar = ruta.match(/^\/historial\/([^/]+)$/);
  if (metodo === 'DELETE' && mEliminar) {
    await RegistroDAO.eliminar(mEliminar[1]);
    return { id: mEliminar[1], eliminada: true, offline: true };
  }
  const mEditar = ruta.match(/^\/historial\/([^/]+)$/);
  if (metodo === 'PATCH' && mEditar) {
    const notaEditada = {
      id: mEditar[1],
      tipo: body?.tipo || 'consulta',
      titulo: body?.titulo || '',
      descripcion: body?.descripcion || '',
      resultado: body?.resultado || null,
      offline: true,
    };
    await RegistroDAO.guardarUno(notaEditada, 0);
    return notaEditada;
  }
  return { offline: true, pendienteSincronizacion: true };
}

export async function pedirConOffline(metodo, ruta, { token, body, onCambioEstadoRed } = {}) {
  try {
    const datos = await pedir(metodo, ruta, { token, body });
    onCambioEstadoRed?.(true);
    if (metodo === 'GET') await guardarCachePorRuta(ruta, datos).catch(() => {});
    // Nota eliminada con conexión: también se quita de la copia del teléfono
    const mBorrada = metodo === 'DELETE' && ruta.match(/^\/historial\/([^/]+)$/);
    if (mBorrada) await RegistroDAO.eliminar(mBorrada[1]).catch(() => {});
    return datos;
  } catch (err) {
    if (!esErrorDeRed(err)) throw err;
    onCambioEstadoRed?.(false);
    if (metodo === 'GET') {
      const local = await leerCachePorRuta(ruta);
      if (local !== null) return local;
      throw err;
    }
    if (ruta.startsWith('/citas') || ruta.startsWith('/historial')) {
      // La nota nueva lleva su id desde el teléfono (ver generarUUID)
      if (metodo === 'POST' && ruta === '/historial' && !body?.id) body = { ...body, id: generarUUID() };
      await ColaSyncDAO.encolar(metodo, ruta, body);
      return aplicarMutacionLocal(metodo, ruta, body);
    }
    throw err;
  }
}

export function sincronizarCola(token) {
  if (!token) return Promise.resolve({ enviados: 0, fallidos: 0, pendientes: 0 });
  // Si ya hay una sincronización en marcha, se espera esa misma en lugar de enviar todo dos veces
  if (!sincronizacionEnCurso) {
    sincronizacionEnCurso = enviarCola(token).finally(() => {
      sincronizacionEnCurso = null;
    });
  }
  return sincronizacionEnCurso;
}

async function enviarCola(token) {
  const pendientes = await ColaSyncDAO.obtenerPendientes();
  let enviados = 0;
  let fallidos = 0;
  for (const item of pendientes) {
    try {
      const body = item.payload ? JSON.parse(item.payload) : undefined;
      await pedir(item.metodo, item.ruta, { token, body });
      await ColaSyncDAO.marcarEnviado(item.id);
      enviados += 1;
    } catch (err) {
      if (esErrorDeRed(err)) break;
      await ColaSyncDAO.registrarError(item.id, err.message);
      if ((item.intentos || 0) >= 2) await ColaSyncDAO.marcarEnviado(item.id);
      fallidos += 1;
    }
  }
  return { enviados, fallidos, pendientes: await ColaSyncDAO.contarPendientes() };
}
