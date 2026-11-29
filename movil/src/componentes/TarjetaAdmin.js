import { View, Text, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';
import { Etiqueta } from './Etiqueta';

// Tarjeta de las listas del administrador: título, etiqueta opcional, líneas de detalle y botones abajo
export function TarjetaAdmin({ titulo, etiqueta, lineas = [], children }) {
    const { colores } = useTema();

    return (
        <View style={[estilos.tarjeta, { backgroundColor: colores.superficie, borderColor: colores.borde }]}>
            <View style={estilos.cabecera}>
                <Text style={[estilos.titulo, { color: colores.texto }]}>{titulo}</Text>
                {etiqueta ? <Etiqueta texto={etiqueta} /> : null}
            </View>
            {lineas.filter(Boolean).map((linea) => (
                <Text key={linea} style={[estilos.linea, { color: colores.textoSuave }]}>
                    {linea}
                </Text>
            ))}
            {children ? <View style={estilos.acciones}>{children}</View> : null}
        </View>
    );
}

const estilos = StyleSheet.create({
    tarjeta: { borderWidth: 2, borderBottomWidth: 5, borderRadius: 12, padding: 12, marginBottom: 12 },
    cabecera: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    titulo: { flex: 1, fontSize: 16, fontWeight: 'bold' },
    linea: { fontSize: 12, marginTop: 4 },
    acciones: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
});
