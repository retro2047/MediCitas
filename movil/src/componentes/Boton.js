import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTema } from '../contexto/tema';

export function Boton({ titulo, onPress, cargando = false, peligro = false, pequeno = false, style }) {
  const { colores } = useTema();
  return (
    <Pressable
      onPress={onPress}
      disabled={cargando}
      style={[
        estilos.boton,
        { backgroundColor: peligro ? colores.rojoClaro : colores.verdeClaro, borderColor: colores.borde },
        pequeno && estilos.pequeno,
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colores.texto} />
      ) : (
        <Text style={[estilos.texto, { color: colores.texto }, pequeno && estilos.textoPequeno]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: { borderWidth: 2, borderBottomWidth: 5, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  pequeno: { alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 16 },
  texto: { fontSize: 16, fontWeight: 'bold' },
  textoPequeno: { fontSize: 14 },
});
