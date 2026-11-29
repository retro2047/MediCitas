import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSesion } from '../contexto/sesion';
import { colores } from '../constantes/colores';

// Franja verde oscuro de arriba: sección + nombre + DUI/edad (o carnet/especialidad)
export function Encabezado({ seccion }) {
    const { sesion, perfil } = useSesion();
    const insets = useSafeAreaInsets();

    const detalle = !perfil
        ? ' '
        : sesion.rol === 'paciente'
            ? `DUI: ${perfil.dui} · ${perfil.edad} años`
            : sesion.rol === 'medico'
                ? `Carnet: ${perfil.carnet} · ${perfil.edad} años`
                : `Usuario: ${perfil.usuario} · Acceso total`;

    return (
        <View style={[estilos.encabezado, { paddingTop: insets.top + 12 }]}>
            <Text style={estilos.seccion}>{seccion}</Text>
            <Text style={estilos.nombre}>{sesion.nombre}</Text>
            <Text style={estilos.detalle}>{detalle}</Text>
        </View>
    );
}

const estilos = StyleSheet.create({
    encabezado: { backgroundColor: colores.verdeOscuro, paddingBottom: 14, paddingHorizontal: 20 },
    seccion: { color: colores.blanco, fontSize: 11, fontWeight: 'bold' },
    nombre: { color: colores.blanco, fontSize: 22, fontWeight: 'bold', marginTop: 2 },
    detalle: { color: colores.blanco, fontSize: 12, marginTop: 2 },
});