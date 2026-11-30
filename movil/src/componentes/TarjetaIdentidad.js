import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSesion } from '../contexto/sesion';
import { useTema } from '../contexto/tema';
import { Avatar } from './Avatar';

// Franja blanca debajo del encabezado verde (mockups de Figma): marca de la clínica
// y tarjeta del usuario con su foto de perfil (o sus iniciales si no tiene foto).
export function TarjetaIdentidad() {
    const { sesion, perfil } = useSesion();
    const { colores } = useTema();
    if (!sesion || sesion.rol === 'admin') return null;

    const esMedico = sesion.rol === 'medico';
    const detalle = !perfil
        ? ' '
        : esMedico
            ? `Carnet: ${perfil.carnet}  ·  ${perfil.edad} años`
            : `DUI: ${perfil.dui}  ·  ${perfil.edad} años`;

    return (
        <View style={[estilos.franja, { backgroundColor: colores.superficie, borderBottomColor: colores.borde }]}>
            <View style={estilos.marca}>
                <View style={[estilos.icono, { backgroundColor: colores.verdeOscuro }]}>
                    <Feather name="award" size={16} color="#FFFFFF" />
                </View>
                <View>
                    <Text style={[estilos.app, { color: colores.texto }]}>MEDICITAS</Text>
                    <Text style={[estilos.centro, { color: colores.textoSuave }]}>Centro Médico Integral</Text>
                </View>
            </View>

            <View style={estilos.usuario}>
                <Avatar tamano={52} />
                <View style={estilos.textos}>
                    <Text style={[estilos.titulo, { color: colores.texto }]}>
                        {esMedico ? 'Perfil Médico' : 'Expediente clínico'}
                    </Text>
                    <Text style={[estilos.detalle, { color: colores.textoSuave }]}>{detalle}</Text>
                </View>
            </View>
        </View>
    );
}

const estilos = StyleSheet.create({
    // Ocupa todo el ancho: compensa el padding de 16 del contenido de Pantalla
    franja: { marginHorizontal: -16, marginTop: -16, marginBottom: 8, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 2 },
    marca: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    icono: { width: 30, height: 30, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
    app: { fontSize: 11, fontWeight: 'bold' },
    centro: { fontSize: 10 },
    usuario: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 },
    textos: { flex: 1 },
    titulo: { fontSize: 20, fontWeight: 'bold' },
    detalle: { fontSize: 12, marginTop: 2 },
});
