import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSesion } from '../contexto/sesion';

// Carga datos cada vez que la pantalla se muestra (también al volver de otra pantalla).
// Devuelve { datos, cargando, error, recargar }.
export function useCarga(funcion, dependencias = []) {
    const { cerrarSesion } = useSesion();
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {
        setCargando(true);
        setError('');
        try {
            setDatos(await funcion());
        } catch (e) {
            if (e.status === 401) cerrarSesion(); // el token venció: de vuelta al login
            setError(e.message);
        } finally {
            setCargando(false);
        }
    }, dependencias);

    useFocusEffect(
        useCallback(() => {
            cargar();
        }, [cargar])
    );

    return { datos, cargando, error, recargar: cargar };
}