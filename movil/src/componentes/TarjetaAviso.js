import { useMemo } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Etiqueta } from './Etiqueta';
import { useTema } from '../contexto/tema';

// Aviso de la clínica (ej. Jornada de Vacunación). La imagen es opcional.
export function TarjetaAviso({ aviso }) {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);

    return (
        <View style={estilos.tarjeta}>
            {aviso.imagen_url ? <Image source={{ uri: aviso.imagen_url }} style={estilos.imagen} /> : null}
            {aviso.etiqueta ? <Etiqueta texto={aviso.etiqueta} /> : null}
            <Text style={estilos.titulo}>{aviso.titulo}</Text>
            {aviso.descripcion ? <Text style={estilos.descripcion}>{aviso.descripcion}</Text> : null}
        </View>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    tarjeta: {
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderBottomWidth: 5,
        borderColor: colores.borde,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    imagen: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },
    titulo: { fontSize: 17, fontWeight: 'bold', color: colores.texto, marginTop: 6 },
    descripcion: { fontSize: 12, color: colores.textoSuave, marginTop: 4 },
});
