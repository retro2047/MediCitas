import {useMemo,  useState } from 'react';
import { Text, StyleSheet } from 'react-native'; // ← CAMBIÓ: ya no se importa ScrollView
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'; // ← NUEVO
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../contexto/sesion';
import { TarjetaLogo } from '../componentes/TarjetaLogo';
import { Campo } from '../componentes/Campo';
import { Boton } from '../componentes/Boton';
import { useTema } from '../contexto/tema';
import { formatearDui, formatearFecha, fechaAIso } from '../utilidades/formato';

export default function Registro() {
    const { rol } = useLocalSearchParams();
    const esMedico = rol === 'medico';
    const { registrarse } = useSesion();
  const { colores } = useTema();
  const estilos = useMemo(() => crearEstilos(colores), [colores]);

    const [usuario, setUsuario] = useState('');
    const [password, setPassword] = useState('');
    const [dui, setDui] = useState('');
    const [nombre, setNombre] = useState('');
    const [fecha, setFecha] = useState('');
    const [carnet, setCarnet] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    // Revisa los datos en el teléfono antes de enviarlos. Devuelve el mensaje de error, o null.
    function validar() {
        if (!usuario || !password) return 'Escribe un usuario y una contraseña';
        if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
        if (esMedico) {
            if (!carnet) return 'Escribe tu carnet';
        } else {
            if (!nombre) return 'Escribe tu nombre completo';
            if (!/^\d{8}-\d$/.test(dui)) return 'El DUI debe tener el formato 00000000-0';
            if (!fechaAIso(fecha)) return 'Escribe una fecha de nacimiento válida (DD/MM/AAAA)';
        }
        return null;
    }

    async function crearCuenta() {
        const problema = validar();
        if (problema) {
            setError(problema);
            return;
        }

        const datos = esMedico
            ? { usuario: usuario.trim(), password, carnet: carnet.trim().toUpperCase() }
            : { usuario: usuario.trim(), password, dui, nombre: nombre.trim(), fecha_nacimiento: fechaAIso(fecha) };

        setError('');
        setEnviando(true);
        try {
            await registrarse(rol, datos);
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
            bottomOffset={24} // ← NUEVO
            keyboardShouldPersistTaps="handled"
        >
            <TarjetaLogo etiqueta={esMedico ? 'Médico' : 'Paciente'} />

            <Text style={estilos.titulo}>Crear Cuenta</Text>

            <Campo
                etiqueta="Usuario:"
                value={usuario}
                onChangeText={setUsuario}
                autoCapitalize="none"
                autoCorrect={false}
            />

            {esMedico ? (
                <Campo
                    etiqueta="Carnet:"
                    placeholder="CM-00000"
                    value={carnet}
                    onChangeText={setCarnet}
                    autoCapitalize="characters"
                />
            ) : (
                <>
                    <Campo etiqueta="Nombre completo:" value={nombre} onChangeText={setNombre} />
                    <Campo
                        etiqueta="DUI:"
                        placeholder="00000000-0"
                        value={dui}
                        onChangeText={(t) => setDui(formatearDui(t))}
                        keyboardType="number-pad"
                    />
                    <Campo
                        etiqueta="Fecha de nacimiento:"
                        placeholder="DD/MM/AAAA"
                        value={fecha}
                        onChangeText={(t) => setFecha(formatearFecha(t))}
                        keyboardType="number-pad"
                    />
                </>
            )}

            <Campo
                etiqueta="Contraseña:"
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChangeText={setPassword}
                contrasena // ← CAMBIÓ: antes era secureTextEntry
            />

            {error ? <Text style={estilos.error}>{error}</Text> : null}

            <Boton titulo="Crear Cuenta" onPress={crearCuenta} cargando={enviando} />

            <Boton
                titulo="Iniciar Sesión"
                pequeno
                style={estilos.botonSecundario}
                onPress={() => router.replace({ pathname: '/login', params: { rol } })}
            />
        </KeyboardAwareScrollView>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    fondo: { backgroundColor: colores.fondo },
    contenedor: { flexGrow: 1, padding: 24, paddingTop: 56, paddingBottom: 40 },
    titulo: { fontSize: 26, fontWeight: 'bold', color: colores.texto, marginTop: 20, marginBottom: 16 },
    error: { color: '#B3261E', marginBottom: 12 },
    botonSecundario: { marginTop: 24 },
});
