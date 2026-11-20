import { API_URL } from '../config';

// Envía una petición a la API. Si algo falla, lanza un Error con un mensaje claro.
export async function pedir(metodo, ruta, { token, body } = {}) {
    let respuesta;
    try {
        respuesta = await fetch(API_URL + ruta, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: body && JSON.stringify(body),
        });
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisa tu conexión a internet.');
    }

    const datos = await respuesta.json().catch(() => null);
    if (!respuesta.ok) {
        const error = new Error(datos?.error || `Error ${respuesta.status}`);
        error.status = respuesta.status; // para saber si fue 401, 404, 409...
        throw error;
    }
    return datos;
}