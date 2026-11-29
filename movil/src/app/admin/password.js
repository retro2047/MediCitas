import { useState } from 'react';
import { Text, Alert, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSesion } from '@/contexto/sesion';
import { useTema } from '@/contexto/tema';
import { Campo } from '@/componentes/Campo';
import { Boton } from '@/componentes/Boton';

// Restablecer la contraseña de un paciente o médico que la olvidó
export default function RestablecerPassword() {
    const { id, nombre, usuario } = useLocalSearchParams();
    const { pedirConSesion } = useSesion();
    const { colores } = useTema();
    const insets = useSafeAreaInsets();

    const [nueva, setNueva] = useState('');
    const [confirmar, setConfirmar] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    async function guardar() {
        if (nueva.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }
        if (nueva !== confirmar) {
            setError('Las dos contraseñas no coinciden.');
            return;
        }
        setEnviando(true);
        setError('');
        try {
            await pedirConSesion('PATCH', `/admin/usuarios/${id}/password`, { passwordNueva: nueva });
            Alert.alert('Contraseña restablecida', `Entrégale la nueva contraseña a ${nombre} (usuario: ${usuario}).`);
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
            <Text style={[estilos.titulo, { color: colores.texto }]}>Restablecer contraseña</Text>
            <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
                {nombre} · usuario: {usuario}
            </Text>

            <Campo etiqueta="Nueva contraseña" value={nueva} onChangeText={setNueva} contrasena />
            <Campo etiqueta="Repite la contraseña" value={confirmar} onChangeText={setConfirmar} contrasena />

            {error ? <Text style={estilos.error}>{error}</Text> : null}
            <Boton titulo="Guardar contraseña" onPress={guardar} cargando={enviando} style={estilos.boton} />
            <Boton titulo="Cancelar" pequeno onPress={() => router.back()} style={estilos.cancelar} />
        </KeyboardAwareScrollView>
    );
}

const estilos = StyleSheet.create({
    contenido: { paddingHorizontal: 16 },
    titulo: { fontSize: 24, fontWeight: 'bold' },
    subtitulo: { fontSize: 13, marginTop: 2, marginBottom: 16 },
    error: { color: '#B3261E', marginBottom: 8 },
    boton: { marginTop: 8 },
    cancelar: { marginTop: 16 },
});
