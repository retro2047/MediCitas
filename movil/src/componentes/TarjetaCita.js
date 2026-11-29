import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Etiqueta } from './Etiqueta';
import { useTema } from '../contexto/tema';
import { fechaHoraCorta, horaCorta } from '../utilidades/fechas';


const NOMBRE_ESTADO = {
    confirmada: 'Confirmada',
    pendiente: 'Pendiente',
    cancelada: 'Cancelada',
    completada: 'Completada',
};

// Tarjeta de una cita. El paciente ve al médico; el médico ve al paciente.
export function TarjetaCita({ cita, vista = 'paciente', seleccionada = false, onPress }) {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    const COLOR_ESTADO = {
        confirmada: colores.verdeClaro,
        pendiente: colores.blanco,
        cancelada: colores.rojoClaro,
        completada: colores.verdeClaro,
    };

    const titulo = vista === 'paciente' ? cita.medico : cita.paciente;

    // El paciente ve la especialidad; el médico (que siempre es la misma) ve la hora de la consulta
    const etiqueta = vista === 'paciente' ? cita.especialidad : `Consulta — ${horaCorta(cita.fecha_hora)}`;

    return (
        <Pressable
            onPress={onPress}
            disabled={!onPress}
            style={[estilos.tarjeta, seleccionada && estilos.seleccionada]}
        >
            <View style={estilos.fila}>
                <Etiqueta texto={etiqueta} />
                <Etiqueta texto={NOMBRE_ESTADO[cita.estado]} color={COLOR_ESTADO[cita.estado]} />
            </View>

            <Text style={estilos.titulo}>{titulo}</Text>
            {cita.motivo ? <Text style={estilos.motivo}>{cita.motivo}</Text> : null}

            <View style={[estilos.fila, estilos.pie]}>
                <View style={estilos.dato}>
                    <Feather name="calendar" size={11} color={colores.textoSuave} />
                    <Text style={estilos.textoDato}>{fechaHoraCorta(cita.fecha_hora)}</Text>
                </View>
                <View style={estilos.dato}>
                    <Feather name="map-pin" size={11} color={colores.textoSuave} />
                    <Text style={estilos.textoDato}>{cita.sede}</Text>
                </View>
            </View>
        </Pressable>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    tarjeta: {
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderBottomWidth: 5,
        borderColor: colores.borde,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    seleccionada: { backgroundColor: colores.verdeClaro },
    fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    titulo: { fontSize: 17, fontWeight: 'bold', color: colores.texto, marginTop: 8 },
    motivo: { fontSize: 12, color: colores.textoSuave, marginTop: 2 },
    pie: { borderTopWidth: 1, borderColor: '#CFCFCF', marginTop: 8, paddingTop: 6 },
    dato: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
    textoDato: { fontSize: 10, color: colores.textoSuave },
});
