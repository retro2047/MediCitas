import { useState } from 'react';
import { router } from 'expo-router';
import { useSesion } from '@/contexto/sesion';
import { useCarga } from '@/hooks/useCarga';
import { Pantalla } from '@/componentes/Pantalla';
import { Campo } from '@/componentes/Campo';
import { Filtros } from '@/componentes/Filtros';
import { Titulo } from '@/componentes/Titulo';
import { TarjetaAdmin } from '@/componentes/TarjetaAdmin';
import { Boton } from '@/componentes/Boton';
import { Estado } from '@/componentes/Estado';

const FILTROS_ROL = [
    { valor: '', texto: 'Todos' },
    { valor: 'paciente', texto: 'Pacientes' },
    { valor: 'medico', texto: 'Médicos' },
];

// Pacientes y médicos con cuenta. Desde aquí se restablece la contraseña de quien la olvidó.
export default function UsuariosAdmin() {
    const { pedirConSesion } = useSesion();
    const [rol, setRol] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const { datos, cargando, error } = useCarga(() => pedirConSesion('GET', '/admin/usuarios'));

    // Los filtros se aplican en el teléfono: la lista ya está descargada
    const texto = busqueda.trim().toLowerCase();
    const filtrados = datos?.filter(
        (u) =>
            (!rol || u.rol === rol) &&
            (!texto || `${u.nombre} ${u.usuario} ${u.dui ?? ''} ${u.carnet ?? ''}`.toLowerCase().includes(texto))
    );

    return (
        <Pantalla seccion="USUARIOS">
            <Campo
                etiqueta="Buscar"
                placeholder="Nombre, usuario, DUI o carnet"
                value={busqueda}
                onChangeText={setBusqueda}
                autoCapitalize="none"
                autoCorrect={false}
            />
            <Filtros opciones={FILTROS_ROL} valor={rol} onCambiar={setRol} />

            <Titulo texto={`USUARIOS (${filtrados?.length ?? 0})`} />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={filtrados?.length === 0}
                textoVacio="Ningún usuario coincide."
            />
            {filtrados?.map((u) => (
                <TarjetaAdmin
                    key={u.id}
                    titulo={u.nombre}
                    etiqueta={u.rol === 'medico' ? 'Médico' : 'Paciente'}
                    lineas={[`Usuario: ${u.usuario}`, u.dui ? `DUI: ${u.dui}` : `Carnet: ${u.carnet}`, u.correo]}
                >
                    <Boton
                        titulo="Restablecer contraseña"
                        pequeno
                        onPress={() =>
                            router.push({
                                pathname: '/admin/password',
                                params: { id: u.id, nombre: u.nombre, usuario: u.usuario },
                            })
                        }
                    />
                </TarjetaAdmin>
            ))}
        </Pantalla>
    );
}
