import { useState } from 'react';
import { View, Text, Pressable, Image, ScrollView, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSesion } from '@/contexto/sesion';
import { useTema } from '@/contexto/tema';
import { useCarga } from '@/hooks/useCarga';
import { Campo } from '@/componentes/Campo';
import { Boton } from '@/componentes/Boton';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

// Formulario de aviso. Sin id → aviso nuevo (POST). Con id → editar uno existente (PUT).
export default function FormularioAviso() {
    const params = useLocalSearchParams();
    const editando = Boolean(params.id);
    const { pedirConSesion } = useSesion();
    const { colores } = useTema();
    const insets = useSafeAreaInsets();

    // Al editar, los campos empiezan con lo que ya tenía el aviso
    const [titulo, setTitulo] = useState(params.titulo || '');
    const [etiqueta, setEtiqueta] = useState(editando ? params.etiqueta || '' : 'Aviso importante');
    const [descripcion, setDescripcion] = useState(params.descripcion || '');
    const [vigenteHasta, setVigenteHasta] = useState(params.vigente_hasta || '');
    const [imagenUrl, setImagenUrl] = useState(params.imagen_url || '');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    // Fotos que hay en el servidor (backend/public/avisos)
    const { datos: imagenes } = useCarga(() => pedirConSesion('GET', '/admin/imagenes'));

    async function guardar() {
        if (!titulo.trim()) {
            setError('Escribe un título para el aviso.');
            return;
        }
        if (vigenteHasta.trim() && !FECHA.test(vigenteHasta.trim())) {
            setError('La fecha debe tener el formato AAAA-MM-DD, por ejemplo 2026-12-31.');
            return;
        }
        setEnviando(true);
        setError('');
        const body = {
            titulo: titulo.trim(),
            etiqueta: etiqueta.trim(),
            descripcion: descripcion.trim(),
            vigente_hasta: vigenteHasta.trim(),
            imagen_url: imagenUrl,
        };
        try {
            if (editando) {
                await pedirConSesion('PUT', `/admin/avisos/${params.id}`, body);
            } else {
                await pedirConSesion('POST', '/admin/avisos', body);
            }
            router.back(); // la lista se recarga sola al volver (useCarga)
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <KeyboardAwareScrollView
            style={{ flex: 1, backgroundColor: colores.fondo }}
            contentContainerStyle={[
                estilos.contenido,
                { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
            ]}
            bottomOffset={24}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={[estilos.titulo, { color: colores.texto }]}>{editando ? 'Editar aviso' : 'Nuevo aviso'}</Text>
            <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
                Lo verán pacientes y médicos en su Inicio, hasta la fecha de vigencia.
            </Text>

            <Campo
                etiqueta="Título"
                placeholder="Ej. Jornada de Vacunación - Diciembre 2026"
                value={titulo}
                onChangeText={setTitulo}
                maxLength={120}
            />
            <Campo
                etiqueta="Etiqueta"
                placeholder="Ej. Aviso importante"
                value={etiqueta}
                onChangeText={setEtiqueta}
                maxLength={40}
            />
            <Campo
                etiqueta="Descripción"
                placeholder="Qué, cuándo y qué debe hacer el paciente"
                value={descripcion}
                onChangeText={setDescripcion}
                multiline
            />
            <Campo
                etiqueta="Vigente hasta (AAAA-MM-DD)"
                placeholder="Vacío = no vence"
                value={vigenteHasta}
                onChangeText={setVigenteHasta}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
            />

            <Text style={[estilos.etiqueta, { color: colores.texto }]}>Imagen</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.galeria}>
                <Pressable
                    onPress={() => setImagenUrl('')}
                    style={[
                        estilos.miniatura,
                        estilos.sinImagen,
                        { borderColor: colores.borde, backgroundColor: colores.superficie },
                        !imagenUrl && { borderColor: colores.texto, borderWidth: 4 },
                    ]}
                >
                    <Text style={[estilos.textoSinImagen, { color: colores.texto }]}>Sin imagen</Text>
                </Pressable>
                {imagenes?.map((img) => (
                    <Pressable
                        key={img.url}
                        onPress={() => setImagenUrl(img.url)}
                        style={[
                            estilos.miniatura,
                            { borderColor: colores.borde },
                            imagenUrl === img.url && { borderColor: colores.texto, borderWidth: 4 },
                        ]}
                    >
                        <Image source={{ uri: img.url }} style={estilos.imagen} />
                    </Pressable>
                ))}
            </ScrollView>
            {imagenes?.length === 0 ? (
                <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
                    No hay fotos en el servidor (carpeta backend/public/avisos).
                </Text>
            ) : null}

            <View style={estilos.espacio} />
            {error ? <Text style={estilos.error}>{error}</Text> : null}
            <Boton titulo="Guardar aviso" onPress={guardar} cargando={enviando} />
            <Boton titulo="Cancelar" pequeno onPress={() => router.back()} style={estilos.cancelar} />
        </KeyboardAwareScrollView>
    );
}

const estilos = StyleSheet.create({
    contenido: { paddingHorizontal: 16 },
    titulo: { fontSize: 24, fontWeight: 'bold' },
    subtitulo: { fontSize: 13, marginTop: 2, marginBottom: 16 },
    etiqueta: { fontWeight: 'bold', marginBottom: 6 },
    galeria: { gap: 10, paddingBottom: 4 },
    miniatura: { width: 130, height: 70, borderWidth: 2, borderRadius: 10, overflow: 'hidden' },
    sinImagen: { alignItems: 'center', justifyContent: 'center' },
    textoSinImagen: { fontSize: 12, fontWeight: 'bold' },
    imagen: { width: '100%', height: '100%' },
    espacio: { height: 16 },
    error: { color: '#B3261E', marginBottom: 8 },
    cancelar: { marginTop: 16 },
});
