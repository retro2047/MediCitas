import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores } from '../constantes/colores';

// Estructura de los pasos de agendar: título grande arriba, lista, y botón fijo abajo (opcional)
export function PasoAgendar({ titulo, children, pie }) {
    const insets = useSafeAreaInsets();
    return (
        <View style={[estilos.fondo, { paddingTop: insets.top + 12 }]}>
            <Text style={estilos.titulo}>{titulo}</Text>
            <ScrollView contentContainerStyle={estilos.contenido}>{children}</ScrollView>
            {pie ? <View style={estilos.pie}>{pie}</View> : null}
        </View>
    );
}

const estilos = StyleSheet.create({
    fondo: { flex: 1, backgroundColor: colores.fondo },
    titulo: { fontSize: 24, fontWeight: 'bold', color: colores.texto, paddingHorizontal: 16, marginBottom: 16 },
    contenido: { paddingHorizontal: 16, paddingBottom: 24 },
    pie: { paddingHorizontal: 16, paddingBottom: 16 },
});