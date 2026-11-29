import { useMemo } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';
// Un paciente en la lista del médico, como en el mockup: "Carlos Contreras — DUI: 04567890-1"
export function TarjetaPaciente({ paciente, onPress }) {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    return (
        <Pressable onPress={onPress} style={estilos.tarjeta}>
            <Text style={estilos.texto}>
                {paciente.nombre} — DUI: {paciente.dui}
            </Text>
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
        paddingVertical: 14,
        paddingHorizontal: 14,
        marginBottom: 14,
    },
    texto: { fontSize: 14, fontWeight: 'bold', color: colores.texto },
});
