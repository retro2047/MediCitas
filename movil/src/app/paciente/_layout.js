import { Tabs } from 'expo-router/js-tabs';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../../contexto/tema';

// Pestañas de abajo del paciente: Inicio, Citas, Historial, Perfil
export default function PacienteLayout() {
    const insets = useSafeAreaInsets();
  const { colores } = useTema();
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                        tabBarActiveTintColor: colores.texto,
                tabBarInactiveTintColor: colores.textoSuave,
                // insets.bottom es el espacio de la barra de gestos del teléfono, para no quedar debajo de ella
                tabBarStyle: { height: 70 + insets.bottom,backgroundColor: colores.superficie,  borderTopWidth: 3, borderTopColor: colores.borde },
                tabBarLabelStyle: { fontSize: 11, fontWeight: 'bold' },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{ title: 'Inicio', tabBarIcon: ({ color }) => <Feather name="home" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="citas"
                options={{
                    title: 'Citas',
                    popToTopOnBlur: true,
                    tabBarIcon: ({ color }) => <Feather name="calendar" size={20} color={color} />,
                }}
            />
            <Tabs.Screen
                name="historial"
                options={{ title: 'Historial', tabBarIcon: ({ color }) => <Feather name="clipboard" size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="perfil"
                options={{ title: 'Perfil', tabBarIcon: ({ color }) => <Feather name="user" size={20} color={color} /> }}
            />
        </Tabs>
    );
}
