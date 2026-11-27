import { Tabs } from 'expo-router/js-tabs';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores } from '@/constantes/colores';

// Pestañas de abajo del médico, como en el mockup: Agenda, Pacientes, Expediente, Perfil
export default function PestanasMedico() {
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colores.verdeOscuro,
                tabBarInactiveTintColor: colores.textoSuave,
                tabBarStyle: { height: 70 + insets.bottom, borderTopWidth: 3, borderTopColor: colores.borde },
                tabBarLabelStyle: { fontSize: 11, fontWeight: 'bold' },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{ title: 'Agenda', tabBarIcon: ({ color }) => <Feather name="home" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="pacientes"
                options={{ title: 'Pacientes', tabBarIcon: ({ color }) => <Feather name="users" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="expediente"
                options={{ title: 'Expediente', tabBarIcon: ({ color }) => <Feather name="clipboard" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="perfil"
                options={{ title: 'Perfil', tabBarIcon: ({ color }) => <Feather name="user" size={20} color={color} /> }}
            />
        </Tabs>
    );
}