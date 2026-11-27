import { router } from 'expo-router';

// Abre el formulario de nota en modo "editar", con los datos actuales ya escritos.
// Se usa desde Inicio, Expediente y el expediente de un paciente.
export function abrirEditarNota(registro) {
    router.push({
        pathname: '/medico/nota',
        params: {
            notaId: registro.id,
            nombre: registro.paciente,
            tipo: registro.tipo,
            titulo: registro.titulo,
            descripcion: registro.descripcion ?? '',
            resultado: registro.resultado ?? '',
        },
    });
}