import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Etiqueta } from './Etiqueta';
import { useTema } from '../contexto/tema';
import { fechaSimple } from '../utilidades/fechas';

const ICONO = { consulta: 'heart', receta: 'file-text', resultado: 'activity' };

// Tarjeta de un registro del historial (consulta, receta o resultado).
// Si recibe onEditar, muestra la píldora "Editar Nota" (solo la usa el médico).
export function TarjetaRegistro({ registro, mostrarPaciente = false, onEditar }) {
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);

    return (
        <View style={estilos.tarjeta}>
            <View style={estilos.fila}>
                <View style={estilos.icono}>
                    <Feather name={ICONO[registro.tipo]} size={18} color={colores.texto} />
                </View>

                <View style={estilos.cuerpo}>
                    <View style={estilos.cabecera}>
                        <Text style={estilos.titulo}>
                            {mostrarPaciente ? registro.paciente : registro.titulo}
                        </Text>
                        <Text style={estilos.fecha}>{fechaSimple(registro.fecha)}</Text>
                    </View>
                    {registro.descripcion ? <Text style={estilos.descripcion}>{registro.descripcion}</Text> : null}
                </View>
            </View>

            <View style={estilos.etiquetas}>
                {onEditar ? (
                    <Pressable onPress={onEditar} hitSlop={6} style={estilos.editar}>
                        <Text style={estilos.textoEditar}>Editar Nota</Text>
                    </Pressable>
                ) : null}
                {registro.resultado ? <Etiqueta texto={registro.resultado} /> : null}
                {registro.medico ? <Etiqueta texto={registro.medico} color={colores.blanco} /> : null}
                {registro.origen ? <Etiqueta texto={registro.origen} color={colores.blanco} /> : null}
            </View>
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
    fila: { flexDirection: 'row', gap: 10 },
    icono: {
        width: 36,
        height: 36,
        borderWidth: 1.5,
        borderColor: colores.borde,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cuerpo: { flex: 1 },
    cabecera: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
    titulo: { fontSize: 15, fontWeight: 'bold', color: colores.texto, flexShrink: 1 },
    fecha: { fontSize: 10, color: colores.textoSuave },
    descripcion: { fontSize: 12, color: colores.textoSuave, marginTop: 2 },
    etiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
    editar: {
        backgroundColor: colores.verdeClaro,
        borderWidth: 1.2,
        borderColor: colores.borde,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 1,
    },
    textoEditar: { fontSize: 10, fontWeight: 'bold', color: colores.texto },
});
