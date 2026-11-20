import { View, Text, Image, StyleSheet } from 'react-native';
import { colores } from '../constantes/colores';

// Tarjeta blanca con el logo de la UES y una etiqueta abajo (MediCitas, Paciente o Médico)
export function TarjetaLogo({ etiqueta }) {
    return (
        <View style={estilos.tarjeta}>
            <Image source={require('../../assets/images/logo-UesMedic.png')} style={estilos.logo} />
            <View style={estilos.etiqueta}>
                <Text style={estilos.textoEtiqueta}>{etiqueta}</Text>
            </View>
        </View>
    );
}

const estilos = StyleSheet.create({
    tarjeta: {
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderColor: colores.borde,
        borderRadius: 16,
        paddingVertical: 20,
        alignItems: 'center',
    },
    logo: { width: 110, height: 110, resizeMode: 'contain' },
    etiqueta: {
        marginTop: 10,
        backgroundColor: colores.verdeClaro,
        borderWidth: 1.5,
        borderColor: colores.borde,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 3,
    },
    textoEtiqueta: { fontWeight: 'bold', fontSize: 12, color: colores.texto },
});