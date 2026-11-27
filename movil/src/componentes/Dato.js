import { View, Text, StyleSheet } from 'react-native';
import { colores } from '../constantes/colores';

// Una fila del perfil: "Correo: carlos@mail.com". Si no hay valor, muestra una raya.
export function Dato({ etiqueta, valor }) {
    return (
        <View style={estilos.dato}>
            <Text style={estilos.texto}>
                <Text style={estilos.negrita}>{etiqueta}: </Text>
                {valor || '—'}
            </Text>
        </View>
    );
}

const estilos = StyleSheet.create({
    dato: {
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderBottomWidth: 4,
        borderColor: colores.borde,
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
    },
    texto: { color: colores.texto, fontSize: 14 },
    negrita: { fontWeight: 'bold' },
});