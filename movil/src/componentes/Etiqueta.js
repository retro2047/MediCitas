import { View, Text, StyleSheet } from 'react-native';
import { colores } from '../constantes/colores';

// Las "píldoras" pequeñas de los mockups: Medicina General, Confirmada, Normal...
export function Etiqueta({ texto, color = colores.verdeClaro }) {
    return (
        <View style={[estilos.etiqueta, { backgroundColor: color }]}>
            <Text style={estilos.texto}>{texto}</Text>
        </View>
    );
}

const estilos = StyleSheet.create({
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