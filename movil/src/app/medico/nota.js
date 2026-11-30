import { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSesion } from '@/contexto/sesion';
import { Filtros } from '@/componentes/Filtros';
import { Campo } from '@/componentes/Campo';
import { Boton } from '@/componentes/Boton';
import { colores } from '@/constantes/colores';

const TIPOS = [
    { valor: 'consulta', texto: 'Consulta' },
    { valor: 'receta', texto: 'Receta' },
    { valor: 'resultado', texto: 'Resultado' },
];

// Formulario de nota. Sin notaId → nota nueva (POST). Con notaId → editar una existente (PATCH).
export default function Nota() {
    const params = useLocalSearchParams();
    const { pacienteId, nombre, notaId } = params;
    const editando = Boolean(notaId);
    const { pedirConSesion } = useSesion();
    const insets = useSafeAreaInsets();

    // Al editar, los campos empiezan con lo que ya tenía la nota
    const [tipo, setTipo] = useState(params.tipo || 'consulta');
    const [titulo, setTitulo] = useState(params.titulo || '');
    const [descripcion, setDescripcion] = useState(params.descripcion || '');
    const [resultado, setResultado] = useState(params.resultado || '');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    async function guardar() {
        if (!titulo.trim()) {
            setError('Escribe un título para la nota.');
            return;
        }
        setEnviando(true);
        setError('');
        try {
            if (editando) {
                // La API solo deja cambiar título, descripción y resultado (el tipo no)
                await pedirConSesion('PATCH', `/historial/${notaId}`, {
                    titulo: titulo.trim(),
                    descripcion: descripcion.trim(),
                    resultado: tipo === 'resultado' ? resultado.trim() : null,
                });
            } else {
                await pedirConSesion('POST', '/historial', {
                    paciente_id: pacienteId,
                    tipo,
                    titulo: titulo.trim(),
                    descripcion: descripcion.trim() || null,
                    resultado: tipo === 'resultado' ? resultado.trim() || null : null,
                });
            }
            router.back(); // la pantalla anterior se recarga sola (useCarga)
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    }

    function eliminar() {
        Alert.alert('Eliminar nota', `¿Eliminar "${titulo || 'esta nota'}" del expediente? No se puede deshacer.`, [
            { text: 'No', style: 'cancel' },
            {
                text: 'Sí, eliminar',
                style: 'destructive',
                onPress: async () => {
                    setEnviando(true);
                    try {
                        // Sin conexión, el borrado queda en la cola y se envía al volver la red
                        await pedirConSesion('DELETE', `/historial/${notaId}`);
                        router.back();
                    } catch (e) {
                        setError(e.message);
                    } finally {
                        setEnviando(false);
                    }
                },
            },
        ]);
    }

    return (
        <KeyboardAwareScrollView
            style={estilos.fondo}
            contentContainerStyle={[
                estilos.contenido,
                { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
            ]}
            bottomOffset={24}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={estilos.titulo}>{editando ? 'Editar nota' : 'Nueva nota'}</Text>
            <Text style={estilos.paciente}>Paciente: {nombre}</Text>

            <Text style={estilos.etiqueta}>Tipo</Text>
            {editando ? (
                <Text style={estilos.tipoFijo}>{TIPOS.find((t) => t.valor === tipo)?.texto}</Text>
            ) : (
                <Filtros opciones={TIPOS} valor={tipo} onCambiar={setTipo} />
            )}
            <View style={estilos.espacio} />

            <Campo
                etiqueta="Título"
                placeholder="Ej. Control de presión arterial"
                value={titulo}
                onChangeText={setTitulo}
                maxLength={100}
            />
            <Campo
                etiqueta="Descripción"
                placeholder="Diagnóstico, indicaciones o dosis"
                value={descripcion}
                onChangeText={setDescripcion}
                multiline
            />
            {tipo === 'resultado' ? (
                <Campo
                    etiqueta="Resultado"
                    placeholder="Ej. Normal"
                    value={resultado}
                    onChangeText={setResultado}
                    maxLength={40}
                />
            ) : null}

            {error ? <Text style={estilos.error}>{error}</Text> : null}
            <Boton titulo="Guardar nota" onPress={guardar} cargando={enviando} style={estilos.boton} />
            {editando ? (
                <Boton titulo="Eliminar nota" peligro onPress={eliminar} style={estilos.volver} />
            ) : null}
            <Boton titulo="Cancelar" pequeno onPress={() => router.back()} style={estilos.volver} />
        </KeyboardAwareScrollView>
    );
}

const estilos = StyleSheet.create({
    fondo: { flex: 1, backgroundColor: colores.fondo },
    contenido: { paddingHorizontal: 16 },
    titulo: { fontSize: 24, fontWeight: 'bold', color: colores.texto },
    paciente: { color: colores.textoSuave, marginTop: 2, marginBottom: 16 },
    etiqueta: { fontWeight: 'bold', color: colores.texto, marginBottom: 6 },
    tipoFijo: { fontSize: 15, color: colores.texto },
    espacio: { height: 16 },
    error: { color: '#B3261E', marginBottom: 8 },
    boton: { marginTop: 8 },
    volver: { marginTop: 16 },
});
