import { useState } from 'react';
import { Text, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSesion } from '@/contexto/sesion';
import { useTema } from '@/contexto/tema';
import { useCarga } from '@/hooks/useCarga';
import { Campo } from '@/componentes/Campo';
import { Filtros } from '@/componentes/Filtros';
import { Boton } from '@/componentes/Boton';
import { Estado } from '@/componentes/Estado';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

// Registrar un médico nuevo en la clínica. La API le crea horarios para los próximos 30 días.
export default function FormularioMedico() {
    const { pedirConSesion } = useSesion();
    const { colores } = useTema();
    const insets = useSafeAreaInsets();

    const [nombre, setNombre] = useState('');
    const [carnet, setCarnet] = useState('');
    const [fechaNacimiento, setFechaNacimiento] = useState('');
    const [especialidadId, setEspecialidadId] = useState('');
    const [sede, setSede] = useState('Sede Central, Planta Baja');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    const { datos: especialidades, cargando } = useCarga(() => pedirConSesion('GET', '/especialidades'));
    // Filtros trabaja con { valor, texto }; el valor va como texto para compararlo con el estado
    const opciones = especialidades?.map((e) => ({ valor: String(e.id), texto: e.nombre })) ?? [];

    async function guardar() {
        if (!nombre.trim() || !carnet.trim() || !fechaNacimiento.trim() || !especialidadId) {
            setError('Completa nombre, carnet, fecha de nacimiento y especialidad.');
            return;
        }
        if (!FECHA.test(fechaNacimiento.trim())) {
            setError('La fecha debe tener el formato AAAA-MM-DD, por ejemplo 1985-04-10.');
            return;
        }
        setEnviando(true);
        setError('');
        try {
            const medico = await pedirConSesion('POST', '/admin/medicos', {
                nombre: nombre.trim(),
                carnet: carnet.trim(),
                fecha_nacimiento: fechaNacimiento.trim(),
                especialidad_id: Number(especialidadId),
                sede: sede.trim(),
            });
            Alert.alert(
                'Médico registrado',
                `${medico.nombre} ya tiene ${medico.horarios} horarios disponibles. ` +
                    `Para entrar a la app debe crear su cuenta con el carnet ${medico.carnet}.`
            );
            router.back();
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
            <Text style={[estilos.titulo, { color: colores.texto }]}>Registrar médico</Text>
            <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
                Se le crearán horarios de lunes a viernes para los próximos 30 días.
            </Text>

            <Campo etiqueta="Nombre" placeholder="Ej. Dr. Pérez Ruiz" value={nombre} onChangeText={setNombre} maxLength={100} />
            <Campo
                etiqueta="Carnet"
                placeholder="Ej. CM-78901"
                value={carnet}
                onChangeText={setCarnet}
                autoCapitalize="characters"
                maxLength={50}
            />
            <Campo
                etiqueta="Fecha de nacimiento (AAAA-MM-DD)"
                placeholder="Ej. 1985-04-10"
                value={fechaNacimiento}
                onChangeText={setFechaNacimiento}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
            />
            <Campo etiqueta="Sede" value={sede} onChangeText={setSede} maxLength={80} />

            <Text style={[estilos.etiqueta, { color: colores.texto }]}>Especialidad</Text>
            <Estado cargando={cargando && !especialidades} />
            <Filtros opciones={opciones} valor={especialidadId} onCambiar={setEspecialidadId} />

            {error ? <Text style={estilos.error}>{error}</Text> : null}
            <Boton titulo="Registrar médico" onPress={guardar} cargando={enviando} style={estilos.boton} />
            <Boton titulo="Cancelar" pequeno onPress={() => router.back()} style={estilos.cancelar} />
        </KeyboardAwareScrollView>
    );
}

const estilos = StyleSheet.create({
    contenido: { paddingHorizontal: 16 },
    titulo: { fontSize: 24, fontWeight: 'bold' },
    subtitulo: { fontSize: 13, marginTop: 2, marginBottom: 16 },
    etiqueta: { fontWeight: 'bold', marginBottom: 6 },
    error: { color: '#B3261E', marginTop: 12 },
    boton: { marginTop: 20 },
    cancelar: { marginTop: 16 },
});
