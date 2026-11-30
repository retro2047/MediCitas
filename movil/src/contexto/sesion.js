import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { guardar, leer, borrar } from '../servicios/almacen';
import { pedir } from '../servicios/api';
import { pedirConOffline, sincronizarCola } from '../servicios/sincronizacion';
import { ColaSyncDAO } from '../bd/dao/ColaSyncDAO';
import { CitaDAO } from '../bd/dao/CitaDAO';
import { RegistroDAO } from '../bd/dao/RegistroDAO';
import { PacienteDAO } from '../bd/dao/PacienteDAO';

const CLAVE = 'sesion';
const CLAVE_PERFIL = 'perfil_cache';

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [enLinea, setEnLinea] = useState(true);
  const [pendientesSync, setPendientesSync] = useState(0);
  const [sincronizando, setSincronizando] = useState(false);

  const actualizarConteoCola = useCallback(async () => {
    const n = await ColaSyncDAO.contarPendientes().catch(() => 0);
    setPendientesSync(n);
  }, []);

  const recargarPerfil = useCallback(async (tokenParam) => {
    const token = tokenParam || sesion?.token;
    if (!token) { setPerfil(null); return null; }
    try {
      const datos = await pedir('GET', '/auth/perfil', { token });
      setPerfil(datos);
      setEnLinea(true);
      await guardar(CLAVE_PERFIL, JSON.stringify(datos)).catch(() => {});
      return datos;
    } catch {
      const cache = await leer(CLAVE_PERFIL).catch(() => null);
      if (cache) {
        const parsed = JSON.parse(cache);
        setPerfil(parsed);
        setEnLinea(false);
        return parsed;
      }
      return null;
    }
  }, [sesion?.token]);

  const sincronizarAhora = useCallback(async () => {
    if (!sesion?.token) return;
    setSincronizando(true);
    try {
      const res = await sincronizarCola(sesion.token);
      setPendientesSync(res.pendientes);
      if (res.enviados > 0) setEnLinea(true);
    } finally {
      setSincronizando(false);
    }
  }, [sesion?.token]);

  useEffect(() => {
    leer(CLAVE).then((texto) => { if (texto) setSesion(JSON.parse(texto)); }).catch(() => {}).finally(() => setCargando(false));
    actualizarConteoCola();
  }, [actualizarConteoCola]);

  useEffect(() => {
    if (!sesion) { setPerfil(null); return; }
    recargarPerfil(sesion.token);
    sincronizarAhora();
  }, [sesion]);

  useEffect(() => {
    let cancelarNetInfo = null;
    import('@react-native-community/netinfo')
      .then((mod) => {
        const NetInfo = mod.default || mod;
        cancelarNetInfo = NetInfo.addEventListener((estado) => {
          const conectado = Boolean(estado.isConnected && estado.isInternetReachable !== false);
          setEnLinea(conectado);
          if (conectado && sesion?.token) sincronizarAhora();
        });
      })
      .catch(() => {});

    const subApp = AppState.addEventListener('change', (estado) => {
      if (estado === 'active' && sesion?.token) sincronizarAhora();
    });

    return () => {
      if (cancelarNetInfo) cancelarNetInfo();
      subApp.remove();
    };
  }, [sesion?.token, sincronizarAhora]);

  async function iniciarSesion(usuario, password, rolEsperado) {
    const datos = await pedir('POST', '/auth/login', { body: { usuario, password } });
    // La cuenta de administrador puede entrar desde la pantalla de médico o de paciente
    if (rolEsperado && datos.rol !== rolEsperado && datos.rol !== 'admin') {
      throw new Error(`Esta cuenta pertenece a un ${datos.rol}, no a un ${rolEsperado}.`);
    }
    await guardar(CLAVE, JSON.stringify(datos));
    setSesion(datos);
    setEnLinea(true);
    return datos;
  }

  async function registrarse(rol, datos) {
    await pedir('POST', `/auth/registro/${rol}`, { body: datos });
    return iniciarSesion(datos.usuario, datos.password, rol);
  }

  async function cerrarSesion() {
    await borrar(CLAVE).catch(() => {});
    await borrar(CLAVE_PERFIL).catch(() => {});
    await CitaDAO.limpiar().catch(() => {});
    await RegistroDAO.limpiar().catch(() => {});
    await PacienteDAO.limpiar().catch(() => {});
    await ColaSyncDAO.limpiar().catch(() => {});
    setSesion(null);
    setPerfil(null);
    setPendientesSync(0);
  }

  async function pedirConSesion(metodo, ruta, body) {
    const res = await pedirConOffline(metodo, ruta, {
      token: sesion?.token,
      body,
      onCambioEstadoRed: setEnLinea,
    });
    if (metodo !== 'GET') await actualizarConteoCola();
    return res;
  }

  return (
    <SesionContext.Provider
      value={{
        sesion, perfil, cargando, enLinea, pendientesSync, sincronizando,
        iniciarSesion, registrarse, cerrarSesion, pedirConSesion, recargarPerfil, sincronizarAhora,
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  return useContext(SesionContext);
}
