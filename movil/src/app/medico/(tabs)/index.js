import { router } from 'expo-router';
import { useSesion } from '@/contexto/sesion';
import { useCarga } from '@/hooks/useCarga';
import { pedir } from '@/servicios/api';
import { Pantalla } from '@/componentes/Pantalla';
import { Titulo } from '@/componentes/Titulo';
import { TarjetaCita } from '@/componentes/TarjetaCita';
import { TarjetaRegistro } from '@/componentes/TarjetaRegistro';
import { TarjetaAviso } from '@/componentes/TarjetaAviso';
import { Estado } from '@/componentes/Estado';
import { abrirEditarNota } from '@/utilidades/navegacion';

// Inicio del médico (mockup "medico-Inicio"): próximas citas, notas recientes y avisos
export default function InicioMedico() {
    const { pedirConSesion } = useSesion();

    const { datos, cargando, error } = useCarga(async () => {
        const [citas, notas, avisos] = await Promise.all([
            pedirConSesion('GET', '/citas?proximas=1'),
            pedirConSesion('GET', '/historial'),
            pedir('GET', '/avisos').catch(() => []), // si los avisos fallan, el resto de la pantalla sigue
        ]);
        return { citas, notas, avisos };
    });

    return (
        <Pantalla seccion="INICIO">
            <Titulo texto="PRÓXIMAS CITAS" enlace="Ver todas" onEnlace={() => router.push('/medico/agenda')} />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.citas.length === 0}
                textoVacio="No tienes citas próximas."
            />
            {datos?.citas.slice(0, 2).map((c) => (
                <TarjetaCita key={c.id} cita={c} vista="medico" onPress={() => router.push('/medico/agenda')} />
            ))}

            <Titulo texto="NOTAS RECIENTES" enlace="Ver todo" onEnlace={() => router.navigate('/medico/expediente')} />
            <Estado vacio={datos?.notas.length === 0} textoVacio="Aún no has escrito notas." />
            {datos?.notas.slice(0, 2).map((r) => (
                <TarjetaRegistro key={r.id} registro={r} mostrarPaciente onEditar={() => abrirEditarNota(r)} />
            ))}

            {datos?.avisos.length ? <Titulo texto="AVISOS" /> : null}
            {datos?.avisos.map((a) => <TarjetaAviso key={a.id} aviso={a} />)}
        </Pantalla>
    );
}
