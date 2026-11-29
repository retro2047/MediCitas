import { Stack } from 'expo-router';

export default function MedicoLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="nota" />
      <Stack.Screen name="paciente/[id]" />
      <Stack.Screen name="agenda" />
    </Stack>
  );
}
