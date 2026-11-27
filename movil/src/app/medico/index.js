import { useCallback, useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSesion } from '../../contexto/sesion';
import { useCarga } from '../../hooks/useCarga';
import { Pantalla } from '../../componentes/Pantalla';
import { Titulo } from '../../componentes/Titulo';
import { TarjetaCita } from '../../componentes/TarjetaCita';
import { Boton } from '../../componentes/Boton';
import { Estado } from '../../componentes/Estado';
import { colores } from '../../constantes/colores';
import { fechaHoraLarga } from '../../utilidades/fechas';

// Inicio del médico: su agenda de próximas citas, con Confirmar, Cancelar y Ver expediente
export default function AgendaMedico() {
    const { pedirConSesion } = useSesion();
    const [seleccionada, setSeleccionada] = useState(null);
    const [aviso, setAviso] = useState('');
    const [enviando, setEnviando] = useState(false);

    // Para el médico, GET /citas devuelve las citas de SUS horarios (la API lo decide por el rol del token)
    const { datos: citas, cargando, error, recargar } = useCarga(() =>
        pedirConSesion('GET', '/citas?proximas=1')
    );

    // Al volver a esta pestaña se limpia la selección
    useFocusEffect(
        useCallback(() => {
            setSeleccionada(null);
            setAviso('');
        }, [])
    );

    const pendientes = citas?.filter((c) => c.estado === 'pendiente').length ?? 0;
    const confirmadas = citas?.filter((c) => c.estado === 'confirmada').length ?? 0;

    // Revisa que haya una cita seleccionada antes de hacer algo con ella
    function conSeleccion(accion) {
        if (!seleccionada) {
            setAviso('Toca una cita para seleccionarla primero.');
            return;
        }
        setAviso('');
        accion(seleccionada);
    }

    // accion = 'confirmar' o 'cancelar' (las dos rutas PATCH de la API)
    async function cambiarEstado(cita, accion) {
        setEnviando(true);
        try {
            await pedirConSesion('PATCH', `/citas/${cita.id}/${accion}`);
            setSeleccionada(null);
            await recargar();
        } catch (e) {
            setAviso(e.message);
        } finally {
            setEnviando(false);
        }
    }

    function confirmar(cita) {
        if (cita.estado !== 'pendiente') {
            setAviso('Esa cita ya está confirmada.');
            return;
        }
        cambiarEstado(cita, 'confirmar');
    }

    // Cancelar no se puede deshacer, por eso se pregunta antes con un diálogo de Android
    function cancelar(cita) {
        Alert.alert(
            '¿Cancelar cita?',
            `La cita de ${cita.paciente} del ${fechaHoraLarga(cita.fecha_hora)} será cancelada.`,
            [
                { text: 'No', style: 'cancel' },
                { text: 'Sí, cancelar', style: 'destructive', onPress: () => cambiarEstado(cita, 'cancelar') },
            ]
        );
    }

    function verExpediente(cita) {
        router.navigate({
            pathname: '/medico/pacientes/[id]',
            params: { id: cita.paciente_id, nombre: cita.paciente, dui: cita.paciente_dui },
        });
    }

    const pie = (
        <>
            {aviso ? <Text style={estilos.aviso}>{aviso}</Text> : null}
            <View style={estilos.fila}>
                <Boton
                    titulo="Confirmar"
                    style={estilos.mitad}
                    cargando={enviando}
                    onPress={() => conSeleccion(confirmar)}
                />
                <Boton titulo="Cancelar" peligro style={estilos.mitad} onPress={() => conSeleccion(cancelar)} />
            </View>
            <Boton titulo="Ver expediente" onPress={() => conSeleccion(verExpediente)} />
        </>
    );

    return (
        <Pantalla seccion="INICIO" pie={pie}>
            <View style={estilos.fila}>
                <View style={estilos.contador}>
                    <Text style={estilos.numero}>{pendientes}</Text>
                    <Text style={estilos.textoContador}>Pendientes</Text>
                </View>
                <View style={[estilos.contador, estilos.contadorVerde]}>
                    <Text style={estilos.numero}>{confirmadas}</Text>
                    <Text style={estilos.textoContador}>Confirmadas</Text>
                </View>
            </View>

            <Titulo texto="MI AGENDA" />
            <Estado
                cargando={cargando && !citas}
                error={error}
                vacio={citas?.length === 0}
                textoVacio="No tienes citas próximas."
            />
            {citas?.map((c) => (
                <TarjetaCita
                    key={c.id}
                    cita={c}
                    vista="medico"
                    seleccionada={seleccionada?.id === c.id}
                    onPress={() => {
                        setSeleccionada(seleccionada?.id === c.id ? null : c);
                        setAviso('');
                    }}
                />
            ))}
        </Pantalla>
    );
}

const estilos = StyleSheet.create({
    fila: { flexDirection: 'row', gap: 10 },
    mitad: { flex: 1 },
    aviso: { color: colores.textoSuave, textAlign: 'center' },
    contador: {
        flex: 1,
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderBottomWidth: 5,
        borderColor: colores.borde,
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
    },
    contadorVerde: { backgroundColor: colores.verdeClaro },
    numero: { fontSize: 26, fontWeight: 'bold', color: colores.texto },
    textoContador: { fontSize: 12, fontWeight: 'bold', color: colores.textoSuave },
});