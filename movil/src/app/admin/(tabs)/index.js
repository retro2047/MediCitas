import { View, Text, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSesion } from '@/contexto/sesion';
import { useTema } from '@/contexto/tema';
import { useCarga } from '@/hooks/useCarga';
import { Pantalla } from '@/componentes/Pantalla';
import { Titulo } from '@/componentes/Titulo';
import { TarjetaAviso } from '@/componentes/TarjetaAviso';
import { Boton } from '@/componentes/Boton';
import { Estado } from '@/componentes/Estado';

// Lista de TODOS los avisos (también los vencidos) con Editar y Eliminar
export default function AvisosAdmin() {
    const { pedirConSesion } = useSesion();
    const { colores } = useTema();
    const { datos, cargando, error, recargar } = useCarga(() => pedirConSesion('GET', '/admin/avisos'));

    function editar(aviso) {
        // Los parámetros de una ruta viajan como texto: los null se mandan como ''
        router.push({
            pathname: '/admin/aviso',
            params: {
                id: String(aviso.id),
                titulo: aviso.titulo,
                etiqueta: aviso.etiqueta ?? '',
                descripcion: aviso.descripcion ?? '',
                imagen_url: aviso.imagen_url ?? '',
                vigente_hasta: aviso.vigente_hasta ?? '',
            },
        });
    }

    function eliminar(aviso) {
        Alert.alert('Eliminar aviso', `¿Eliminar "${aviso.titulo}"? Pacientes y médicos dejarán de verlo.`, [
            { text: 'No', style: 'cancel' },
            {
                text: 'Sí, eliminar',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await pedirConSesion('DELETE', `/admin/avisos/${aviso.id}`);
                        recargar();
                    } catch (e) {
                        Alert.alert('No se pudo eliminar', e.message);
                    }
                },
            },
        ]);
    }

    const pie = <Boton titulo="+ Nuevo aviso" onPress={() => router.push('/admin/aviso')} />;

    return (
        <Pantalla seccion="AVISOS" pie={pie}>
            <Titulo texto={`AVISOS PUBLICADOS (${datos?.length ?? 0})`} />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.length === 0}
                textoVacio="No hay avisos. Crea el primero con el botón de abajo."
            />
            {datos?.map((aviso) => (
                <View key={aviso.id} style={estilos.bloque}>
                    <TarjetaAviso aviso={aviso} />
                    <View style={estilos.acciones}>
                        {!aviso.vigente ? (
                            <Text style={[estilos.vencido, { color: colores.textoSuave }]}>Vencido: no se muestra</Text>
                        ) : null}
                        <Boton titulo="Editar" pequeno onPress={() => editar(aviso)} />
                        <Boton titulo="Eliminar" pequeno peligro onPress={() => eliminar(aviso)} />
                    </View>
                </View>
            ))}
        </Pantalla>
    );
}

const estilos = StyleSheet.create({
    bloque: { marginBottom: 18 },
    acciones: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10 },
    vencido: { flex: 1, fontSize: 12, fontWeight: 'bold' },
});
