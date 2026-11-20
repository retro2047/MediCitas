import { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useSesion } from '../../contexto/sesion';
import { pedir } from '../../servicios/api';
import { colores } from '../../constantes/colores';

export default function InicioMedico() {
    const { sesion, cerrarSesion } = useSesion();
    const [perfil, setPerfil] = useState(null);
    const [error, setError] = useState('');

    // Al abrir la pantalla, pide el perfil a la API usando el token
    useEffect(() => {
        pedir('GET', '/auth/perfil', { token: sesion.token })
            .then(setPerfil)
            .catch((e) => setError(e.message));
    }, []);

    return (
        <View style={estilos.contenedor}>
            <View style={estilos.encabezado}>
                <Text style={estilos.seccion}>INICIO</Text>
                <Text style={estilos.nombre}>{sesion.nombre}</Text>
                {perfil ? (
                    <Text style={estilos.datos}>
                        Carnet: {perfil.carnet} · {perfil.especialidad}
                    </Text>
                ) : error ? (
                    <Text style={estilos.datos}>{error}</Text>
                ) : (
                    <ActivityIndicator color={colores.blanco} />
                )}
            </View>

            <Pressable style={estilos.boton} onPress={cerrarSesion}>
                <Text style={estilos.textoBoton}>Cerrar Sesión</Text>
            </Pressable>
        </View>
    );
}

const estilos = StyleSheet.create({
    contenedor: { flex: 1, backgroundColor: colores.fondo },
    encabezado: { backgroundColor: colores.verdeOscuro, paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20 },
    seccion: { color: colores.blanco, fontSize: 11, fontWeight: 'bold' },
    nombre: { color: colores.blanco, fontSize: 24, fontWeight: 'bold', marginTop: 4 },
    datos: { color: colores.blanco, marginTop: 4 },
    boton: {
        margin: 24,
        backgroundColor: colores.verdeClaro,
        borderWidth: 2,
        borderBottomWidth: 5,
        borderColor: colores.borde,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBoton: { fontSize: 16, fontWeight: 'bold', color: colores.texto },
});