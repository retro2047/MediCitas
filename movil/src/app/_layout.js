import { Stack } from 'expo-router';
import { KeyboardProvider } from 'react-native-keyboard-controller'; // ← NUEVO
import { SesionProvider, useSesion } from '../contexto/sesion';

function Navegacion() {
  const { sesion, cargando } = useSesion();

  // Mientras se lee la sesión guardada, no mostramos nada
  if (cargando) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Sin sesión: selector de rol, login y registro */}
      <Stack.Protected guard={!sesion}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>

      {/* Solo pacientes */}
      <Stack.Protected guard={sesion?.rol === 'paciente'}>
        <Stack.Screen name="paciente" />
      </Stack.Protected>

      {/* Solo médicos */}
      <Stack.Protected guard={sesion?.rol === 'medico'}>
        <Stack.Screen name="medico" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <KeyboardProvider>{/* ← NUEVO: vigila el teclado en toda la app */}
      <SesionProvider>
        <Navegacion />
      </SesionProvider>
    </KeyboardProvider>
  );
}