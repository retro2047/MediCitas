import { useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useSesion } from '../contexto/sesion';
import { useTema } from '../contexto/tema';

// "Dr. Ramírez López" → "RL" · "Carlos Contreras" → "CC"
function iniciales(nombre = '') {
    const palabras = nombre.replace(/^(Dr|Dra)\.?\s+/i, '').split(/\s+/).filter(Boolean);
    return palabras.slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
}

// Foto de perfil del usuario. Si no tiene foto (o no carga, por ejemplo sin conexión),
// muestra un círculo con sus iniciales.
export function Avatar({ tamano = 52 }) {
    const { sesion, perfil } = useSesion();
    const { colores } = useTema();
    const [urlConError, setUrlConError] = useState(null);

    const url = perfil?.foto_url;
    const forma = { width: tamano, height: tamano, borderRadius: tamano / 2, borderColor: colores.borde };

    if (url && url !== urlConError) {
        return <Image source={{ uri: url }} onError={() => setUrlConError(url)} style={[estilos.base, forma]} />;
    }
    return (
        <View style={[estilos.base, estilos.circulo, forma, { backgroundColor: colores.verdeClaro }]}>
            <Text style={[estilos.iniciales, { fontSize: tamano * 0.35, color: colores.texto }]}>
                {iniciales(perfil?.nombre || sesion?.nombre)}
            </Text>
        </View>
    );
}

const estilos = StyleSheet.create({
    base: { borderWidth: 2 },
    circulo: { alignItems: 'center', justifyContent: 'center' },
    iniciales: { fontWeight: 'bold' },
});
