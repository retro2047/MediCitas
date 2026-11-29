import { useMemo } from 'react';
import { ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';

// Muestra la ruedita mientras carga, el error si hubo, o un texto si la lista está vacía
export function Estado({ cargando, error, vacio, textoVacio }) {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    if (cargando) return <ActivityIndicator color={colores.verdeOscuro} style={estilos.margen} />;
    if (error) return <Text style={[estilos.texto, estilos.error]}>{error}</Text>;
    if (vacio) return <Text style={estilos.texto}>{textoVacio}</Text>;
    return null;
}

const crearEstilos = (colores) => StyleSheet.create({
    margen: { marginVertical: 16 },
    texto: { color: colores.textoSuave, fontSize: 13, marginVertical: 8 },
    error: { color: '#B3261E' },
});
