import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';

// Título de sección ("PRÓXIMAS CITAS") con enlace opcional a la derecha ("Ver todas")
export function Titulo({ texto, enlace, onEnlace }) {
  const { colores } = useTema();
  const estilos = crearEstilos(colores);
    return (
        <View style={estilos.fila}>
            <Text style={estilos.texto}>{texto}</Text>
            {enlace ? (
                <Pressable onPress={onEnlace} hitSlop={8}>
                    <Text style={estilos.enlace}>{enlace}</Text>
                </Pressable>
            ) : null}
        </View>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    fila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 18,
        marginBottom: 8,
    },
    texto: { fontSize: 12, fontWeight: 'bold', color: colores.textoSuave },
    enlace: { fontSize: 11, fontWeight: 'bold', color: colores.texto },
});
