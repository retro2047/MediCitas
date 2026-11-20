import { router } from 'expo-router';
import { useCarga } from '../../../hooks/useCarga';
import { pedir } from '../../../servicios/api';
import { PasoAgendar } from '../../../componentes/PasoAgendar';
import { Opcion } from '../../../componentes/Opcion';
import { Estado } from '../../../componentes/Estado';

// Paso 1: elegir especialidad
export default function ElegirEspecialidad() {
    const { datos, cargando, error } = useCarga(() => pedir('GET', '/especialidades'));

    return (
        <PasoAgendar titulo="Elegir Especialidad">
            <Estado cargando={cargando && !datos} error={error} />
            {datos?.map((e) => (
                <Opcion
                    key={e.id}
                    texto={e.nombre}
                    onPress={() =>
                        router.push({
                            pathname: '/paciente/citas/medico',
                            params: { especialidadId: e.id, especialidad: e.nombre },
                        })
                    }
                />
            ))}
        </PasoAgendar>
    );
}