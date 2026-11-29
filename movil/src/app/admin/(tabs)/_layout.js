import { Tabs } from 'expo-router/js-tabs';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '@/contexto/tema';

// Pestañas de abajo del administrador: Avisos, Médicos, Usuarios, Perfil
export default function PestanasAdmin() {
    const insets = useSafeAreaInsets();
    const { colores } = useTema();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colores.texto,
                tabBarInactiveTintColor: colores.textoSuave,
                tabBarStyle: {
                    height: 70 + insets.bottom,
                    borderTopWidth: 3,
                    borderTopColor: colores.borde,
                    backgroundColor: colores.superficie,
                },
                tabBarLabelStyle: { fontSize: 11, fontWeight: 'bold' },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{ title: 'Avisos', tabBarIcon: ({ color }) => <Feather name="bell" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="medicos"
                options={{ title: 'Médicos', tabBarIcon: ({ color }) => <Feather name="activity" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="usuarios"
                options={{ title: 'Usuarios', tabBarIcon: ({ color }) => <Feather name="users" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="perfil"
                options={{ title: 'Perfil', tabBarIcon: ({ color }) => <Feather name="user" size={20} color={color} /> }}
            />
        </Tabs>
    );
}
