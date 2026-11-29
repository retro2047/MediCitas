import { useMemo } from 'react';
import { Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { PasoAgendar } from '../../../componentes/PasoAgendar';
import { Boton } from '../../../componentes/Boton';
import { useTema } from '../../../contexto/tema';

// Paso 5: mensaje de éxito
export default function CitaAgendada() {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    function volver() {
        router.dismissAll(); // saca de la pila los pasos de agendar
        router.navigate('/paciente');
    }

    return (
        <PasoAgendar titulo="¡Cita agendada!">
            <Text style={estilos.texto}>
                Tu cita fue registrada exitosamente. El médico la confirmará y la verás en "Mis Citas".
            </Text>
            <Boton titulo="Volver al inicio" onPress={volver} style={estilos.boton} />
        </PasoAgendar>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    texto: { color: colores.textoSuave, fontSize: 14 },
    boton: { marginTop: 120 },
});
