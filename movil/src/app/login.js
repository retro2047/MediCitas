import { useState } from 'react';
import { Text, StyleSheet } from 'react-native'; // ← CAMBIÓ: ya no se importa ScrollView
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'; // ← NUEVO
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../contexto/sesion';
import { TarjetaLogo } from '../componentes/TarjetaLogo';
import { Campo } from '../componentes/Campo';
import { Boton } from '../componentes/Boton';
import { colores } from '../constantes/colores';

export default function Login() {
    const { rol } = useLocalSearchParams();
    const { iniciarSesion } = useSesion();

    const [usuario, setUsuario] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    async function entrar() {
        if (!usuario || !password) {
            setError('Escribe tu usuario y contraseña');
            return;
        }
        setError('');
        setEnviando(true);
        try {
            await iniciarSesion(usuario.trim(), password, rol);
            // No hace falta navegar: al guardar la sesión, el layout cambia de pantalla solo
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <KeyboardAwareScrollView // ← CAMBIÓ: antes era ScrollView
            style={estilos.fondo}
            contentContainerStyle={estilos.contenedor}
            bottomOffset={24} // ← NUEVO: espacio entre el campo y el teclado
            keyboardShouldPersistTaps="handled" // ← NUEVO: permite tocar el botón con el teclado abierto
        >
            <TarjetaLogo etiqueta={rol === 'medico' ? 'Médico' : 'Paciente'} />

            <Text style={estilos.titulo}>Iniciar Sesión</Text>

            <Campo
                etiqueta="Usuario:"
                value={usuario}
                onChangeText={setUsuario}
                autoCapitalize="none"
                autoCorrect={false}
            />
            <Campo
                etiqueta="Contraseña:"
                value={password}
                onChangeText={setPassword}
                contrasena // ← CAMBIÓ: antes era secureTextEntry
            />

            {error ? <Text style={estilos.error}>{error}</Text> : null}

            <Boton titulo="Iniciar Sesión" onPress={entrar} cargando={enviando} />

            <Boton
                titulo="Crear Cuenta"
                pequeno
                style={estilos.botonSecundario}
                onPress={() => router.replace({ pathname: '/registro', params: { rol } })}
            />
        </KeyboardAwareScrollView>
    );
}

const estilos = StyleSheet.create({
    fondo: { backgroundColor: colores.fondo },
    contenedor: { flexGrow: 1, padding: 24, paddingTop: 56 },
    titulo: { fontSize: 26, fontWeight: 'bold', color: colores.texto, marginTop: 20, marginBottom: 16 },
    error: { color: '#B3261E', marginBottom: 12 },
    botonSecundario: { marginTop: 32 },
});