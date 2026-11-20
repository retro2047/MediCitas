import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colores } from '../constantes/colores';

// Botón con el estilo de los mockups: borde negro y "sombra" abajo
export function Boton({ titulo, onPress, cargando = false, peligro = false, pequeno = false, style }) {
    return (
        <Pressable
            onPress={onPress}
            disabled={cargando}
            style={[
                estilos.boton,
                peligro && estilos.peligro,
                pequeno && estilos.pequeno,
                style,
            ]}
        >
            {cargando ? (
                <ActivityIndicator color={colores.texto} />
            ) : (
                <Text style={[estilos.texto, pequeno && estilos.textoPequeno]}>{titulo}</Text>
            )}
        </Pressable>
    );
}

const estilos = StyleSheet.create({
    boton: {
        backgroundColor: colores.verdeClaro,
        borderWidth: 2,
        borderBottomWidth: 5,
        borderColor: colores.borde,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    peligro: { backgroundColor: colores.rojoClaro },
    pequeno: { alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 16 },
    texto: { fontSize: 16, fontWeight: 'bold', color: colores.texto },
    textoPequeno: { fontSize: 14 },
});