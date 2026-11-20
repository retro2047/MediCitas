import { router, useLocalSearchParams } from 'expo-router';
import { useCarga } from '../../../hooks/useCarga';
import { pedir } from '../../../servicios/api';
import { PasoAgendar } from '../../../componentes/PasoAgendar';
import { Opcion } from '../../../componentes/Opcion';
import { Estado } from '../../../componentes/Estado';

// Paso 2: elegir médico de la especialidad elegida
export default function ElegirMedico() {
    const params = useLocalSearchParams();
    const { datos, cargando, error } = useCarga(
        () => pedir('GET', `/medicos?especialidad_id=${params.especialidadId}`),
        [params.especialidadId]
    );

    return (
        <PasoAgendar titulo="Elegir Médico">
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.length === 0}
                textoVacio="No hay médicos disponibles en esta especialidad."
            />
            {datos?.map((m) => (
                <Opcion
                    key={m.id}
                    texto={m.nombre}
                    onPress={() =>
                        router.push({
                            pathname: '/paciente/citas/horario',
                            params: { ...params, medicoId: m.id, medico: m.nombre },
                        })
                    }
                />
            ))}
        </PasoAgendar>
    );
}