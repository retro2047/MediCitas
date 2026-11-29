import { Text, StyleSheet } from 'react-native';
import { useSesion } from '@/contexto/sesion';
import { useTema } from '@/contexto/tema';
import { Pantalla } from '@/componentes/Pantalla';
import { Titulo } from '@/componentes/Titulo';
import { Filtros } from '@/componentes/Filtros';
import { TarjetaAdmin } from '@/componentes/TarjetaAdmin';
import { Boton } from '@/componentes/Boton';

const TEMAS = [
    { valor: 'sistema', texto: 'Automático' },
    { valor: 'claro', texto: 'Claro' },
    { valor: 'oscuro', texto: 'Oscuro' },
];

// Perfil del administrador: sus datos, el tema de la app y cerrar sesión
export default function PerfilAdmin() {
    const { perfil, cerrarSesion } = useSesion();
    const { colores, modo, cambiarModo } = useTema();

    return (
        <Pantalla seccion="PERFIL">
            <Titulo texto="CUENTA" />
            <TarjetaAdmin
                titulo="Administrador"
                etiqueta="Acceso total"
                lineas={[`Usuario: ${perfil?.usuario ?? '-'}`, perfil?.correo ? `Correo: ${perfil.correo}` : null]}
            />
            <Text style={[estilos.nota, { color: colores.textoSuave }]}>
                Esta cuenta administra los avisos, registra médicos y restablece contraseñas de pacientes y médicos.
            </Text>

            <Titulo texto="TEMA DE LA APP" />
            <Filtros opciones={TEMAS} valor={modo} onCambiar={cambiarModo} />

            <Boton titulo="Cerrar Sesión" peligro onPress={cerrarSesion} style={estilos.cerrar} />
        </Pantalla>
    );
}

const estilos = StyleSheet.create({
    nota: { fontSize: 12, marginBottom: 4 },
    cerrar: { marginTop: 32 },
});
