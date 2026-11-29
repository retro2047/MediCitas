import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { TarjetaLogo } from '../componentes/TarjetaLogo';
import { Boton } from '../componentes/Boton';
import { useTema } from '../contexto/tema';

export default function SeleccionRol() {
  const { colores } = useTema();
  const estilos = useMemo(() => crearEstilos(colores), [colores]);

  function irALogin(rol) {
    router.push({ pathname: '/login', params: { rol } });
  }

  return (
    <View style={estilos.contenedor}>
      <TarjetaLogo etiqueta="MediCitas" />
      <Text style={estilos.lema}>Tu salud, simplificada</Text>

      <Boton titulo="Médico" onPress={() => irALogin('medico')} style={estilos.boton} />
      <Boton titulo="Paciente" onPress={() => irALogin('paciente')} style={estilos.boton} />
    </View>
  );
}

const crearEstilos = (colores) => StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo, padding: 24, justifyContent: 'center' },
  lema: { fontSize: 16, color: colores.texto, marginTop: 16, marginBottom: 48 },
  boton: { marginBottom: 32 },
});
