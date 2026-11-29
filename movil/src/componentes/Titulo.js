import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';

// Título de sección ("PRÓXIMAS CITAS") con enlace opcional a la derecha ("Ver todas")
export function Titulo({ texto, enlace, onEnlace }) {
    const { colores } = useTema();

    return (
        <View style={estilos.fila}>
            <Text style={[estilos.texto, { color: colores.textoSuave }]}>{texto}</Text>
            {enlace ? (
                <Pressable onPress={onEnlace} hitSlop={8}>
                    <Text style={[estilos.enlace, { color: colores.texto }]}>{enlace}</Text>
                </Pressable>
            ) : null}
        </View>
    );
}

const estilos = StyleSheet.create({
    fila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 18,
        marginBottom: 8,
    },
    texto: { fontSize: 12, fontWeight: 'bold' },
    enlace: { fontSize: 11, fontWeight: 'bold' },
});