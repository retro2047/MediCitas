import { useState } from 'react';
import { router } from 'expo-router';
import { useSesion } from '@/contexto/sesion';
import { useCarga } from '@/hooks/useCarga';
import { Pantalla } from '@/componentes/Pantalla';
import { Campo } from '@/componentes/Campo';
import { Titulo } from '@/componentes/Titulo';
import { TarjetaPaciente } from '@/componentes/TarjetaPaciente';
import { Estado } from '@/componentes/Estado';

// Los pacientes que han tenido al menos una cita con este médico (mockup "medico-pacientes")
export default function Pacientes() {
    const { pedirConSesion } = useSesion();
    const [busqueda, setBusqueda] = useState('');

    const { datos, cargando, error } = useCarga(() => pedirConSesion('GET', '/historial/pacientes'));

    // El filtro se hace en el teléfono: la lista ya está descargada
    const texto = busqueda.trim().toLowerCase();
    const filtrados = datos?.filter(
        (p) => (p.nombre ?? '').toLowerCase().includes(texto) || (p.dui ?? '').includes(texto)
    );

    return (
        <Pantalla seccion="PACIENTES">
            <Campo
                etiqueta="Buscar"
                placeholder="Nombre o DUI"
                value={busqueda}
                onChangeText={setBusqueda}
                autoCorrect={false}
            />

            <Titulo texto={`MIS PACIENTES (${datos?.length ?? 0})`} />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={filtrados?.length === 0}
                textoVacio={texto ? 'Ningún paciente coincide con la búsqueda.' : 'Aún no tienes pacientes con citas.'}
            />
            {filtrados?.map((p) => (
                <TarjetaPaciente
                    key={p.id}
                    paciente={p}
                    onPress={() =>
                        router.push({
                            pathname: '/medico/paciente/[id]',
                            params: { id: p.id, nombre: p.nombre, dui: p.dui },
                        })
                    }
                />
            ))}
        </Pantalla>
    );
}