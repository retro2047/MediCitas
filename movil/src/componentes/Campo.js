import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../contexto/tema';

export function Campo({ etiqueta, contrasena = false, ...props }) {
  const [visible, setVisible] = useState(false);
  const { colores } = useTema();
  return (
    <View style={estilos.contenedor}>
      <Text style={[estilos.etiqueta, { color: colores.texto }]}>{etiqueta}</Text>
      <View style={[estilos.caja, { backgroundColor: colores.superficie, borderColor: colores.borde }]}>
        <TextInput
          style={[estilos.input, { color: colores.texto }]}
          placeholder="Ingrese aquí"
          placeholderTextColor={colores.placeholder}
          secureTextEntry={contrasena && !visible}
          autoCapitalize={contrasena ? 'none' : undefined}
          {...props}
        />
        {contrasena ? (
          <Pressable onPress={() => setVisible(!visible)} hitSlop={10} accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            <Feather name={visible ? 'eye-off' : 'eye'} size={20} color={colores.texto} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { marginBottom: 14 },
  etiqueta: { fontWeight: 'bold', marginBottom: 6 },
  caja: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderRadius: 10, paddingHorizontal: 12 },
  input: { flex: 1, paddingVertical: 10, fontSize: 16 },
});
