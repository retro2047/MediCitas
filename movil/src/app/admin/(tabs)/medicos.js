import { router } from 'expo-router';
import { useSesion } from '@/contexto/sesion';
import { useCarga } from '@/hooks/useCarga';
import { Pantalla } from '@/componentes/Pantalla';
import { Titulo } from '@/componentes/Titulo';
import { TarjetaAdmin } from '@/componentes/TarjetaAdmin';
import { Boton } from '@/componentes/Boton';
import { Estado } from '@/componentes/Estado';

// Médicos de la clínica: si ya crearon su cuenta y cuántos horarios futuros tienen
export default function MedicosAdmin() {
    const { pedirConSesion } = useSesion();
    const { datos, cargando, error } = useCarga(() => pedirConSesion('GET', '/admin/medicos'));

    const pie = <Boton titulo="+ Registrar médico" onPress={() => router.push('/admin/medico')} />;

    return (
        <Pantalla seccion="MÉDICOS" pie={pie}>
            <Titulo texto={`MÉDICOS DE LA CLÍNICA (${datos?.length ?? 0})`} />
            <Estado cargando={cargando && !datos} error={error} vacio={datos?.length === 0} textoVacio="No hay médicos." />
            {datos?.map((m) => (
                <TarjetaAdmin
                    key={m.id}
                    titulo={m.nombre}
                    etiqueta={m.tiene_cuenta ? 'Con cuenta' : 'Sin cuenta'}
                    lineas={[
                        `${m.carnet} · ${m.especialidad}`,
                        `${m.horarios_futuros} horarios disponibles a futuro`,
                        m.tiene_cuenta ? null : 'Debe crear su cuenta en la app con este carnet',
                    ]}
                />
            ))}
        </Pantalla>
    );
}
