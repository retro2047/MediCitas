import { View, Text, StyleSheet } from 'react-native';
import { useSesion } from '../../contexto/sesion';
import { Pantalla } from '../../componentes/Pantalla';
import { Boton } from '../../componentes/Boton';
import { colores } from '../../constantes/colores';

function Dato({ etiqueta, valor }) {
    return (
        <View style={estilos.dato}>
            <Text style={estilos.texto}>
                <Text style={estilos.negrita}>{etiqueta}: </Text>
                {valor || '—'}
            </Text>
        </View>
    );
}

export default function PerfilPaciente() {
    const { perfil, cerrarSesion } = useSesion();

    return (
        <Pantalla seccion="MI PERFIL" pie={<Boton titulo="Cerrar Sesión" onPress={cerrarSesion} />}>
            <Dato etiqueta="Nombre" valor={perfil?.nombre} />
            <Dato etiqueta="DUI" valor={perfil?.dui} />
            <Dato etiqueta="Correo" valor={perfil?.correo} />
            <Dato etiqueta="Teléfono" valor={perfil?.telefono} />
            <Dato etiqueta="Notificaciones" valor={perfil?.notificaciones ? 'Activadas' : 'Desactivadas'} />
        </Pantalla>
    );
}

const estilos = StyleSheet.create({
    dato: {
        backgroundColor: colores.blanco,
        borderWidth: 2,
        borderBottomWidth: 4,
        borderColor: colores.borde,
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
    },
    texto: { color: colores.texto, fontSize: 14 },
    negrita: { fontWeight: 'bold' },
});