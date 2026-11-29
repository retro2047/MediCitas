import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';

// Las "píldoras" pequeñas de los mockups: Medicina General, Confirmada, Normal...
export function Etiqueta({ texto, color }) {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    return (
        <View style={[estilos.etiqueta, { backgroundColor: color ?? colores.verdeClaro }]}>
            <Text style={estilos.texto}>{texto}</Text>
        </View>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    etiqueta: {
        alignSelf: 'flex-start',
        borderWidth: 1.2,
        borderColor: colores.borde,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 1,
    },
    texto: { fontSize: 10, fontWeight: 'bold', color: colores.texto },
});
