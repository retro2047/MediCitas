import { useState } from 'react';
import { useSesion } from '../../contexto/sesion';
import { useCarga } from '../../hooks/useCarga';
import { Pantalla } from '../../componentes/Pantalla';
import { Filtros, FILTROS_HISTORIAL } from '../../componentes/Filtros';
import { Titulo } from '../../componentes/Titulo';
import { TarjetaRegistro } from '../../componentes/TarjetaRegistro';
import { Estado } from '../../componentes/Estado';

// Las notas que ESTE médico ha escrito, de todos sus pacientes (lo más reciente primero)
export default function ExpedienteMedico() {
    const { pedirConSesion } = useSesion();
    const [tipo, setTipo] = useState('');

    // Aquí el filtro lo hace la API (?tipo=receta), como en el historial del paciente
    const { datos, cargando, error } = useCarga(
        () => pedirConSesion('GET', tipo ? `/historial?tipo=${tipo}` : '/historial'),
        [tipo]
    );

    return (
        <Pantalla seccion="EXPEDIENTE">
            <Filtros opciones={FILTROS_HISTORIAL} valor={tipo} onCambiar={setTipo} />

            <Titulo texto="NOTAS RECIENTES" />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.length === 0}
                textoVacio="Aún no has escrito notas. Agrégalas desde Pacientes."
            />
            {datos?.map((r) => <TarjetaRegistro key={r.id} registro={r} mostrarPaciente />)}
        </Pantalla>
    );
}