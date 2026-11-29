import { useMemo } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';

// Botón blanco grande de los pasos de agendar (especialidad, médico, horario...)
export function Opcion({ texto, onPress, seleccionada = false }) {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    return (
        <Pressable
            onPress={onPress}
            disabled={!onPress}
            style={[estilos.opcion, seleccionada && estilos.seleccionada]}
        >
            <Text style={estilos.texto}>{texto}</Text>
        </Pressable>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    opcion: {
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderBottomWidth: 5,
        borderColor: colores.borde,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 14,
        marginBottom: 14,
    },
    seleccionada: { backgroundColor: colores.verdeClaro },
    texto: { fontSize: 15, fontWeight: 'bold', color: colores.texto },
});
