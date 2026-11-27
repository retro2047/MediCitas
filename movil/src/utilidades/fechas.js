const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

// 14:00 → "02:00 p.m."
function hora12(fecha) {
    const h = fecha.getHours();
    const m = String(fecha.getMinutes()).padStart(2, '0');
    const sufijo = h < 12 ? 'a.m.' : 'p.m.';
    const h12 = String(h % 12 === 0 ? 12 : h % 12).padStart(2, '0');
    return `${h12}:${m} ${sufijo}`;
}

// "2026-11-16T14:00:00.000Z" → "Lun 16 Nov — 08:00 a.m." (en la hora del teléfono)
export function fechaHoraLarga(iso) {
    const f = new Date(iso);
    return `${DIAS[f.getDay()]} ${f.getDate()} ${MESES[f.getMonth()]} — ${hora12(f)}`;
}

// "2026-11-16T14:00:00.000Z" → "Lun. 16 Nov, 08:00 a.m."
export function fechaHoraCorta(iso) {
    const f = new Date(iso);
    return `${DIAS[f.getDay()]}. ${f.getDate()} ${MESES[f.getMonth()]}, ${hora12(f)}`;
}

// "2026-11-16T15:00:00.000Z" → "09:00 a.m." (solo la hora)
export function horaCorta(iso) {
    return hora12(new Date(iso));
}

// "2026-11-11" (columna DATE) → "11 Nov 2026"
export function fechaSimple(texto) {
    const [anio, mes, dia] = texto.slice(0, 10).split('-');
    return `${Number(dia)} ${MESES[Number(mes) - 1]} ${anio}`;
}