import { Stack } from 'expo-router';

// Al entrar, lo primero que se muestra son las pestañas
export const unstable_settings = { initialRouteName: '(tabs)' };

// Pila del administrador: abajo las pestañas; encima se abren los formularios
// (aviso, médico nuevo y restablecer contraseña)
export default function AdminLayout() {
    return <Stack screenOptions={{ headerShown: false }} />;
}
