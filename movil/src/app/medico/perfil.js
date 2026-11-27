import { useSesion } from '../../contexto/sesion';
import { Pantalla } from '../../componentes/Pantalla';
import { Dato } from '../../componentes/Dato';
import { Boton } from '../../componentes/Boton';

export default function PerfilMedico() {
    const { perfil, cerrarSesion } = useSesion();

    return (
        <Pantalla seccion="MI PERFIL" pie={<Boton titulo="Cerrar Sesión" onPress={cerrarSesion} />}>
            <Dato etiqueta="Nombre" valor={perfil?.nombre} />
            <Dato etiqueta="Carnet" valor={perfil?.carnet} />
            <Dato etiqueta="Especialidad" valor={perfil?.especialidad} />
            <Dato etiqueta="Correo" valor={perfil?.correo} />
            <Dato etiqueta="Notificaciones" valor={perfil?.notificaciones ? 'Activadas' : 'Desactivadas'} />
        </Pantalla>
    );
}