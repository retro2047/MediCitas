import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colores } from '../constantes/colores';

// Etiqueta + caja de texto. Con la prop `contrasena` agrega el ojo para mostrar u ocultar.
// Todo lo demás (value, onChangeText...) pasa directo al TextInput.
export function Campo({ etiqueta, contrasena = false, ...props }) {
    const [visible, setVisible] = useState(false);

    return (
        <View style={estilos.contenedor}>
            <Text style={estilos.etiqueta}>{etiqueta}</Text>

            <View style={estilos.caja}>
                <TextInput
                    style={estilos.input}
                    placeholder="Ingrese aquí"
                    placeholderTextColor="#9A9A9A"
                    secureTextEntry={contrasena && !visible}
                    autoCapitalize={contrasena ? 'none' : undefined}
                    {...props}
                />

                {contrasena ? (
                    <Pressable
                        onPress={() => setVisible(!visible)}
                        hitSlop={10}
                        accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                        <Feather name={visible ? 'eye-off' : 'eye'} size={20} color={colores.texto} />
                    </Pressable>
                ) : null}
            </View>
        </View>
    );
}

const estilos = StyleSheet.create({
    contenedor: { marginBottom: 14 },
    etiqueta: { fontWeight: 'bold', color: colores.texto, marginBottom: 6 },
    caja: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderColor: colores.borde,
        borderRadius: 10,
        paddingHorizontal: 12,
    },
    input: { flex: 1, paddingVertical: 10, fontSize: 16, color: colores.texto },
});