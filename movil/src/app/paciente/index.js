import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSesion } from '../../contexto/sesion';
import { useTema } from '../../contexto/tema';
import { useCarga } from '../../hooks/useCarga';
import { pedir } from '../../servicios/api';
import { Pantalla } from '../../componentes/Pantalla';
import { Titulo } from '../../componentes/Titulo';
import { TarjetaCita } from '../../componentes/TarjetaCita';
import { TarjetaRegistro } from '../../componentes/TarjetaRegistro';
import { TarjetaAviso } from '../../componentes/TarjetaAviso';
import { Estado } from '../../componentes/Estado';

const SERVICIOS = [
    { texto: 'Citas', icono: 'calendar', ruta: '/paciente/citas' },
    { texto: 'Historial', icono: 'clipboard', ruta: '/paciente/historial' },
    { texto: 'Recetas', icono: 'file-text', ruta: '/paciente/historial?tipo=receta' },
    { texto: 'Resultados', icono: 'activity', ruta: '/paciente/historial?tipo=resultado' },
];

export default function InicioPaciente() {
    const { pedirConSesion } = useSesion();
    const { colores } = useTema();

    // Las tres secciones se piden a la vez (Promise.all) para que cargue más rápido
    const { datos, cargando, error } = useCarga(async () => {
        const [citas, historial, avisos] = await Promise.all([
            pedirConSesion('GET', '/citas?proximas=1'),
            pedirConSesion('GET', '/historial'),
            pedir('GET', '/avisos').catch(() => []),
        ]);
        return { citas, historial, avisos };
    });

    return (
        <Pantalla seccion="INICIO">
            <Titulo texto="SERVICIOS MÉDICOS" />
            <View style={estilos.servicios}>
                {SERVICIOS.map((s) => (
                    <Pressable key={s.texto} style={estilos.servicio} onPress={() => router.navigate(s.ruta)}>
                        <View
                            style={[
                                estilos.iconoServicio,
                                { borderColor: colores.borde, backgroundColor: colores.superficie },
                            ]}
                        >
                            <Feather name={s.icono} size={20} color={colores.texto} />
                        </View>
                        <Text style={[estilos.textoServicio, { color: colores.texto }]}>{s.texto}</Text>
                    </Pressable>
                ))}
            </View>

            <Titulo texto="PRÓXIMAS CITAS" enlace="Ver todas" onEnlace={() => router.navigate('/paciente/citas')} />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.citas.length === 0}
                textoVacio="No tienes citas próximas."
            />
            {datos?.citas.slice(0, 2).map((c) => <TarjetaCita key={c.id} cita={c} />)}

            <Titulo texto="HISTORIAL MÉDICO" enlace="Ver todo" onEnlace={() => router.navigate('/paciente/historial')} />
            <Estado vacio={datos?.historial.length === 0} textoVacio="Aún no tienes registros médicos." />
            {datos?.historial.slice(0, 2).map((r) => <TarjetaRegistro key={r.id} registro={r} />)}

            {datos?.avisos.length ? <Titulo texto="AVISOS" /> : null}
            {datos?.avisos.map((a) => <TarjetaAviso key={a.id} aviso={a} />)}
        </Pantalla>
    );
}

const estilos = StyleSheet.create({
    servicios: { flexDirection: 'row', justifyContent: 'space-between' },
    servicio: { alignItems: 'center', width: '24%' },
    iconoServicio: {
        width: 44,
        height: 44,
        borderWidth: 2,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textoServicio: { fontSize: 11, fontWeight: 'bold', marginTop: 4 },
});