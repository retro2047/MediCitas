import { useMemo, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../../../contexto/sesion';
import { PasoAgendar } from '../../../componentes/PasoAgendar';
import { Boton } from '../../../componentes/Boton';
import { useTema } from '../../../contexto/tema';

// Confirmación antes de cancelar una cita
export default function CancelarCita() {
    const { citaId, medico, fecha } = useLocalSearchParams();
    const { pedirConSesion } = useSesion();
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    async function cancelar() {
        setEnviando(true);
        setError('');
        try {
            await pedirConSesion('PATCH', `/citas/${citaId}/cancelar`);
            router.back();
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <PasoAgendar titulo="¿Cancelar cita?">
            <Text style={estilos.texto}>
                Esta acción no se puede deshacer. La cita con {medico} del {fecha} será cancelada.
            </Text>
            {error ? <Text style={estilos.error}>{error}</Text> : null}
            <Boton titulo="Sí, cancelar cita" peligro onPress={cancelar} cargando={enviando} style={estilos.boton} />
            <Boton titulo="No, volver" pequeno onPress={() => router.back()} style={estilos.volver} />
        </PasoAgendar>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    texto: { color: colores.textoSuave, fontSize: 14 },
    error: { color: '#B3261E', marginTop: 10 },
    boton: { marginTop: 24 },
    volver: { marginTop: 16 },
});
