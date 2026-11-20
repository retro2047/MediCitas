import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useCarga } from '../../../hooks/useCarga';
import { pedir } from '../../../servicios/api';
import { PasoAgendar } from '../../../componentes/PasoAgendar';
import { Opcion } from '../../../componentes/Opcion';
import { Boton } from '../../../componentes/Boton';
import { Estado } from '../../../componentes/Estado';
import { fechaHoraLarga } from '../../../utilidades/fechas';

// Paso 3: elegir fecha y hora entre los espacios libres del médico
export default function ElegirHorario() {
    const params = useLocalSearchParams();
    const [elegido, setElegido] = useState(null);
    const { datos, cargando, error } = useCarga(
        () => pedir('GET', `/medicos/${params.medicoId}/horarios`),
        [params.medicoId]
    );

    const pie = (
        <Boton
            titulo="Continuar"
            onPress={() =>
                elegido &&
                router.push({
                    pathname: '/paciente/citas/confirmar',
                    params: { ...params, horarioId: elegido.id, fechaHora: elegido.fecha_hora, sede: elegido.sede },
                })
            }
        />
    );

    return (
        <PasoAgendar titulo="Fecha y Horario" pie={pie}>
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.length === 0}
                textoVacio="Este médico no tiene horarios libres."
            />
            {datos?.map((h) => (
                <Opcion
                    key={h.id}
                    texto={fechaHoraLarga(h.fecha_hora)}
                    seleccionada={elegido?.id === h.id}
                    onPress={() => setElegido(h)}
                />
            ))}
        </PasoAgendar>
    );
}