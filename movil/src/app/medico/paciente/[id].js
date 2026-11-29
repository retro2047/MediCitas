import { useMemo, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '@/contexto/sesion';
import { useCarga } from '@/hooks/useCarga';
import { PasoAgendar } from '@/componentes/PasoAgendar';
import { Filtros, FILTROS_HISTORIAL } from '@/componentes/Filtros';
import { Titulo } from '@/componentes/Titulo';
import { TarjetaRegistro } from '@/componentes/TarjetaRegistro';
import { Boton } from '@/componentes/Boton';
import { Estado } from '@/componentes/Estado';
import { useTema } from '../../../contexto/tema';
import { abrirEditarNota } from '@/utilidades/navegacion';

// Expediente de UN paciente. El [id] del nombre del archivo es el id del paciente en la ruta.
export default function ExpedientePaciente() {
   const { colores } = useTema();
   const estilos = useMemo(() => crearEstilos(colores), [colores]);
    const { id, nombre, dui } = useLocalSearchParams();
    const { sesion, pedirConSesion } = useSesion();
    const [tipo, setTipo] = useState('');

    const { datos, cargando, error } = useCarga(
        () => pedirConSesion('GET', `/historial/pacientes/${id}`),
        [id]
    );

    const registros = tipo ? datos?.filter((r) => r.tipo === tipo) : datos;

    const pie = (
        <Boton
            titulo="+ Agregar nota de consulta"
            onPress={() => router.push({ pathname: '/medico/nota', params: { pacienteId: id, nombre } })}
        />
    );

    return (
        <PasoAgendar titulo={nombre} pie={pie}>
            <Text style={estilos.dui}>DUI: {dui}</Text>
            <Filtros opciones={FILTROS_HISTORIAL} valor={tipo} onCambiar={setTipo} />

            <Titulo texto="EXPEDIENTE" enlace="Volver" onEnlace={() => router.back()} />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={registros?.length === 0}
                textoVacio="No hay registros en esta sección."
            />
            {registros?.map((r) => (
                <TarjetaRegistro
                    key={r.id}
                    registro={r}
                    // Solo se pueden editar las notas que escribió este médico (la API también lo exige)
                    onEditar={r.medico_id === sesion.perfilId ? () => abrirEditarNota(r) : undefined}
                />
            ))}
        </PasoAgendar>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    dui: { color: colores.textoSuave, marginTop: -10, marginBottom: 12 },
});
