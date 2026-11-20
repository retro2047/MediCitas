import { ScrollView, View, StyleSheet } from 'react-native';
import { Encabezado } from './Encabezado';
import { colores } from '../constantes/colores';

// Estructura común de las pantallas con pestañas: encabezado verde + contenido que se desliza.
// `pie` es contenido fijo abajo (por ejemplo, los botones de Mis Citas).
export function Pantalla({ seccion, children, pie }) {
    return (
        <View style={estilos.fondo}>
            <Encabezado seccion={seccion} />
            <ScrollView contentContainerStyle={estilos.contenido}>{children}</ScrollView>
            {pie ? <View style={estilos.pie}>{pie}</View> : null}
        </View>
    );
}

const estilos = StyleSheet.create({
    fondo: { flex: 1, backgroundColor: colores.fondo },
    contenido: { padding: 16, paddingBottom: 24 },
    pie: { paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
});