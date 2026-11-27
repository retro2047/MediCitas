import { View, Pressable, Text, StyleSheet } from 'react-native';
import { colores } from '../constantes/colores';

// Los filtros del historial, para no repetirlos en cada pantalla
export const FILTROS_HISTORIAL = [
    { valor: '', texto: 'Todo' },
    { valor: 'consulta', texto: 'Consultas' },
    { valor: 'receta', texto: 'Recetas' },
    { valor: 'resultado', texto: 'Resultados' },
];

// Fila de "píldoras" donde solo una puede estar activa (Todo, Consultas, Recetas...)
export function Filtros({ opciones, valor, onCambiar }) {
    return (
        <View style={estilos.filtros}>
            {opciones.map((o) => (
                <Pressable
                    key={o.valor}
                    onPress={() => onCambiar(o.valor)}
                    style={[estilos.filtro, valor === o.valor && estilos.activo]}
                >
                    <Text style={estilos.texto}>{o.texto}</Text>
                </Pressable>
            ))}
        </View>
    );
}

const estilos = StyleSheet.create({
    filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    filtro: {
        borderWidth: 1.5,
        borderColor: colores.borde,
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 4,
        backgroundColor: colores.blanco,
    },
    activo: { backgroundColor: colores.verdeClaro },
    texto: { fontSize: 12, fontWeight: 'bold', color: colores.texto },
});