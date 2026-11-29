import { useCallback, useMemo, useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSesion } from '../../../contexto/sesion';
import { useCarga } from '../../../hooks/useCarga';
import { Pantalla } from '../../../componentes/Pantalla';
import { Titulo } from '../../../componentes/Titulo';
import { TarjetaCita } from '../../../componentes/TarjetaCita';
import { Boton } from '../../../componentes/Boton';
import { Estado } from '../../../componentes/Estado';
import { useTema } from '../../../contexto/tema';
import { fechaHoraLarga } from '../../../utilidades/fechas';

export default function MisCitas() {
    const { pedirConSesion } = useSesion();
    const { colores } = useTema();
     const estilos = useMemo(() => crearEstilos(colores), [colores]);
    const [seleccionada, setSeleccionada] = useState(null);
    const [aviso, setAviso] = useState('');

    const { datos: citas, cargando, error } = useCarga(() => pedirConSesion('GET', '/citas?proximas=1'));

    // Al volver de reprogramar o cancelar, se limpia la selección (esa cita ya cambió)
    useFocusEffect(
        useCallback(() => {
            setSeleccionada(null);
            setAviso('');
        }, [])
    );

    function requiereSeleccion(accion) {
        if (!seleccionada) {
            setAviso('Toca una cita para seleccionarla primero.');
            return;
        }
        setAviso('');
        accion(seleccionada);
    }

    const pie = (
        <>
            {aviso ? <Text style={estilos.aviso}>{aviso}</Text> : null}
            <Boton titulo="Programar cita" onPress={() => router.push('/paciente/citas/especialidad')} />
            <View style={estilos.fila}>
                <Boton
                    titulo="Reprogramar"
                    style={estilos.mitad}
                    onPress={() =>
                        requiereSeleccion((c) =>
                            router.push({
                                pathname: '/paciente/citas/reprogramar',
                                params: { citaId: c.id, medicoId: c.medico_id, medico: c.medico },
                            })
                        )
                    }
                />
                <Boton
                    titulo="Cancelar"
                    peligro
                    style={estilos.mitad}
                    onPress={() =>
                        requiereSeleccion((c) =>
                            router.push({
                                pathname: '/paciente/citas/cancelar',
                                params: { citaId: c.id, medico: c.medico, fecha: fechaHoraLarga(c.fecha_hora) },
                            })
                        )
                    }
                />
            </View>
        </>
    );

    return (
        <Pantalla seccion="MIS CITAS" pie={pie}>
            <Titulo texto="PRÓXIMAS CITAS" />
            <Estado
                cargando={cargando && !citas}
                error={error}
                vacio={citas?.length === 0}
                textoVacio="No tienes citas próximas. Toca 'Programar cita' para agendar una."
            />
            {citas?.map((c) => (
                <TarjetaCita
                    key={c.id}
                    cita={c}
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

const crearEstilos = (colores) => StyleSheet.create({
    fila: { flexDirection: 'row', gap: 10 },
    mitad: { flex: 1 },
    aviso: { color: colores.textoSuave, textAlign: 'center' },
});
