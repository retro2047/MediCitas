import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSesion } from '@/contexto/sesion';
import { useCarga } from '@/hooks/useCarga';
import { Pantalla } from '@/componentes/Pantalla';
import { Titulo } from '@/componentes/Titulo';
import { TarjetaRegistro } from '@/componentes/TarjetaRegistro';
import { Boton } from '@/componentes/Boton';
import { Estado } from '@/componentes/Estado';
import { abrirEditarNota } from '@/utilidades/navegacion';

// Las notas que ESTE médico ha escrito, de todos sus pacientes (mockup "medico-expediente")
export default function ExpedienteMedico() {
    const { pedirConSesion } = useSesion();
    const { datos, cargando, error } = useCarga(() => pedirConSesion('GET', '/historial'));

    return (
        <Pantalla seccion="EXPEDIENTE">
            <Titulo texto="HISTORIAL MÉDICO" />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.length === 0}
                textoVacio="Aún no has escrito notas."
            />
            {datos?.map((r) => (
                <TarjetaRegistro key={r.id} registro={r} mostrarPaciente onEditar={() => abrirEditarNota(r)} />
            ))}

            {/* Para agregar una nota primero hay que elegir al paciente */}
            <Boton
                titulo="+ Agregar nota de consulta"
                pequeno
                style={estilos.agregar}
                onPress={() => router.navigate('/medico/pacientes')}
            />
        </Pantalla>
    );
}

const estilos = StyleSheet.create({
    agregar: { alignSelf: 'flex-start' },
});