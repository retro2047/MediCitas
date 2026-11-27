import { Stack } from 'expo-router';

// Si se llega directo al expediente (desde Inicio), la lista queda debajo para poder volver
export const unstable_settings = { initialRouteName: 'index' };

// Lista de pacientes → expediente → nueva nota, apilados dentro de la pestaña Pacientes
export default function PacientesLayout() {
    return <Stack screenOptions={{ headerShown: false }} />;
}