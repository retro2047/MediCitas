import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SesionProvider, useSesion } from '../contexto/sesion';
import { TemaProvider, useTema } from '../contexto/tema';

function Navegacion() {
  const { sesion, cargando } = useSesion();
  const { esOscuro } = useTema();
  if (cargando) return null;

  return (
    <>
      <StatusBar style={esOscuro ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!sesion}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="registro" />
        </Stack.Protected>
        <Stack.Protected guard={sesion?.rol === 'paciente'}>
          <Stack.Screen name="paciente" />
        </Stack.Protected>
        <Stack.Protected guard={sesion?.rol === 'medico'}>
          <Stack.Screen name="medico" />
        </Stack.Protected>
        <Stack.Protected guard={sesion?.rol === 'admin'}>
          <Stack.Screen name="admin" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <KeyboardProvider>
      <TemaProvider>
        <SesionProvider>
          <Navegacion />
        </SesionProvider>
      </TemaProvider>
    </KeyboardProvider>
  );
}
