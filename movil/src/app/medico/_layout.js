import { Stack } from 'expo-router';

// Más adelante esto se convierte en las pestañas: Agenda, Pacientes, Expediente, Perfil
export default function MedicoLayout() {
    return <Stack screenOptions={{ headerShown: false }} />;
}