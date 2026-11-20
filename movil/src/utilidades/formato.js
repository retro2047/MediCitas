// Convierte lo que escribe el usuario en un DUI con guion: 045678901 → 04567890-1
export function formatearDui(texto) {
    const digitos = texto.replace(/\D/g, '').slice(0, 9);
    return digitos.length > 8 ? `${digitos.slice(0, 8)}-${digitos.slice(8)}` : digitos;
}

// Agrega las barras mientras se escribe: 15031994 → 15/03/1994
export function formatearFecha(texto) {
    const d = texto.replace(/\D/g, '').slice(0, 8);
    if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
    if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
    return d;
}

// 15/03/1994 → 1994-03-15 (el formato que espera la API). Devuelve null si no es válida.
export function fechaAIso(texto) {
    const partes = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!partes) return null;
    const [, dia, mes, anio] = partes;
    const fecha = new Date(`${anio}-${mes}-${dia}T00:00:00`);
    if (isNaN(fecha) || fecha.getDate() !== Number(dia) || fecha > new Date()) return null;
    return `${anio}-${mes}-${dia}`;
}