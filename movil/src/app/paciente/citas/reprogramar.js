import { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../../../contexto/sesion';
import { useCarga } from '../../../hooks/useCarga';
import { pedir } from '../../../servicios/api';
import { PasoAgendar } from '../../../componentes/PasoAgendar';
import { Opcion } from '../../../componentes/Opcion';
import { Boton } from '../../../componentes/Boton';
import { Estado } from '../../../componentes/Estado';
import { fechaHoraLarga } from '../../../utilidades/fechas';

// Elegir otro horario del mismo médico para una cita existente
export default function ReprogramarCita() {
    const { citaId, medicoId } = useLocalSearchParams();
    const { pedirConSesion } = useSesion();
    const [elegido, setElegido] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    const { datos, cargando, error: errorCarga } = useCarga(
        () => pedir('GET', `/medicos/${medicoId}/horarios`),
        [medicoId]
    );

    async function confirmar() {
        if (!elegido) {
            setError('Elige un nuevo horario.');
            return;
        }
        setEnviando(true);
        setError('');
        try {
            await pedirConSesion('PATCH', `/citas/${citaId}/reprogramar`, { horario_id: elegido.id });
            router.back();
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    }

    const pie = (
        <>
            {error ? <Text style={estilos.error}>{error}</Text> : null}
            <Boton titulo="Confirmar cambio" onPress={confirmar} cargando={enviando} />
        </>
    );

    return (
        <PasoAgendar titulo="Reprogramar Cita" pie={pie}>
            <Estado cargando={cargando && !datos} error={errorCarga} />
            {datos?.map((h) => (
                <Opcion
                    key={h.id}
                    texto={fechaHoraLarga(h.fecha_hora)}
                    seleccionada={elegido?.id === h.id}
                    onPress={() => setElegido(h)}
                />
            ))}
        </PasoAgendar>
    );
}

const estilos = StyleSheet.create({
    error: { color: '#B3261E', marginBottom: 10 },
});