import { Stack } from 'expo-router';

// Los pasos de agendar, reprogramar y cancelar se apilan dentro de la pestaña Citas
export default function CitasLayout() {
    return <Stack screenOptions={{ headerShown: false }} />;
}