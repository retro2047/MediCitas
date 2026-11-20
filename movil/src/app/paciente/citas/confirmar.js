import { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../../../contexto/sesion';
import { PasoAgendar } from '../../../componentes/PasoAgendar';
import { Opcion } from '../../../componentes/Opcion';
import { Boton } from '../../../componentes/Boton';
import { fechaHoraLarga } from '../../../utilidades/fechas';

// Paso 4: resumen y confirmación. Aquí se crea la cita en la API.
export default function ConfirmarCita() {
    const params = useLocalSearchParams();
    const { pedirConSesion } = useSesion();
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    async function confirmar() {
        setEnviando(true);
        setError('');
        try {
            await pedirConSesion('POST', '/citas', { horario_id: params.horarioId });
            router.replace('/paciente/citas/exito');
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    }

    const pie = (
        <>
            {error ? <Text style={estilos.error}>{error}</Text> : null}
            <Boton titulo="Confirmar cita" onPress={confirmar} cargando={enviando} />
        </>
    );

    return (
        <PasoAgendar titulo="Confirmar Cita" pie={pie}>
            <Opcion texto={`Especialidad: ${params.especialidad}`} />
            <Opcion texto={`Médico: ${params.medico}`} />
            <Opcion texto={`Fecha: ${fechaHoraLarga(params.fechaHora)}`} />
            <Opcion texto={`Sede: ${params.sede}`} />
        </PasoAgendar>
    );
}

const estilos = StyleSheet.create({
    error: { color: '#B3261E', marginBottom: 10 },
});