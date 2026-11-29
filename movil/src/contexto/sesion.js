import { createContext, useContext, useEffect, useState } from 'react';
import { pedir } from '../servicios/api';
import { guardar, leer, borrar } from '../servicios/almacen';

const SesionContext = createContext(null);
const CLAVE = 'sesion';

export function SesionProvider({ children }) {
    const [sesion, setSesion] = useState(null);
    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Al abrir la app, recupera la sesión guardada (si existe)
    useEffect(() => {
        leer(CLAVE)
            .then((texto) => {
                if (texto) setSesion(JSON.parse(texto));
            })
            .finally(() => setCargando(false));
    }, []);

    // Cada vez que cambia la sesión, trae el perfil (nombre, DUI, edad...) una sola vez
    useEffect(() => {
        if (!sesion) {
            setPerfil(null);
            return;
        }
        pedir('GET', '/auth/perfil', { token: sesion.token })
            .then(setPerfil)
            .catch(() => setPerfil(null));
    }, [sesion]);

    async function iniciarSesion(usuario, password, rolEsperado) {
        const datos = await pedir('POST', '/auth/login', { body: { usuario, password } });

        if (datos.rol !== rolEsperado) {
            throw new Error(
                rolEsperado === 'medico' ? 'Esta cuenta no es de médico' : 'Esta cuenta no es de paciente'
            );
        }

        await guardar(CLAVE, JSON.stringify(datos));
        setSesion(datos);
    }

    // Crea la cuenta y, si sale bien, inicia sesión de una vez con los mismos datos
    async function registrarse(rol, datos) {
        await pedir('POST', `/auth/registro/${rol}`, { body: datos });
        await iniciarSesion(datos.usuario, datos.password, rol);
    }

    async function cerrarSesion() {
        await borrar(CLAVE);
        setSesion(null);
    }

    // Atajo para que las pantallas no repitan el token en cada petición
    function pedirConSesion(metodo, ruta, body) {
        return pedir(metodo, ruta, { token: sesion?.token, body });
    }

  async function recargarPerfil() {
    if (!sesion?.token) return null;
    const datos = await pedir('GET', '/auth/perfil', { token: sesion.token });
    setPerfil(datos);
    return datos;
  }
    
    return (
        <SesionContext.Provider
            value={{ sesion, perfil, cargando, iniciarSesion, registrarse, cerrarSesion, pedirConSesion, recargarPerfil }}
        >
            {children}
        </SesionContext.Provider>
    );
}

export function useSesion() {
    return useContext(SesionContext);
}
