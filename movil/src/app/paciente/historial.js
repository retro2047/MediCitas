import { useEffect, useState , useMemo} from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSesion } from '../../contexto/sesion';
import { useCarga } from '../../hooks/useCarga';
import { Pantalla } from '../../componentes/Pantalla';
import { Titulo } from '../../componentes/Titulo';
import { TarjetaRegistro } from '../../componentes/TarjetaRegistro';
import { Estado } from '../../componentes/Estado';
import { useTema } from '../../contexto/tema';

const FILTROS = [
    { valor: '', texto: 'Todo' },
    { valor: 'consulta', texto: 'Consultas' },
    { valor: 'receta', texto: 'Recetas' },
    { valor: 'resultado', texto: 'Resultados' },
];

export default function Historial() {
    const params = useLocalSearchParams();
    const { pedirConSesion } = useSesion();
    const [tipo, setTipo] = useState(params.tipo || '');
    const { colores } = useTema();
    const estilos = useMemo(() => crearEstilos(colores), [colores]);
    // Si llegan desde Inicio con ?tipo=receta, se aplica ese filtro
    useEffect(() => {
        if (params.tipo !== undefined) setTipo(params.tipo);
    }, [params.tipo]);

    const { datos, cargando, error } = useCarga(
        () => pedirConSesion('GET', tipo ? `/historial?tipo=${tipo}` : '/historial'),
        [tipo]
    );

    return (
        <Pantalla seccion="EXPEDIENTE MÉDICO">
            <View style={estilos.filtros}>
                {FILTROS.map((f) => (
                    <Pressable
                        key={f.valor}
                        onPress={() => setTipo(f.valor)}
                        style={[estilos.filtro, tipo === f.valor && estilos.filtroActivo]}
                    >
                        <Text style={estilos.textoFiltro}>{f.texto}</Text>
                    </Pressable>
                ))}
            </View>

            <Titulo texto="HISTORIAL MÉDICO" />
            <Estado
                cargando={cargando && !datos}
                error={error}
                vacio={datos?.length === 0}
                textoVacio="No hay registros en esta sección."
            />
            {datos?.map((r) => <TarjetaRegistro key={r.id} registro={r} />)}
        </Pantalla>
    );
}

const crearEstilos = (colores) => StyleSheet.create({
    filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    filtro: {
        borderWidth: 1.5,
        borderColor: colores.borde,
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 4,
        backgroundColor: colores.blanco,
    },
    filtroActivo: { backgroundColor: colores.verdeClaro },
    textoFiltro: { fontSize: 12, fontWeight: 'bold', color: colores.texto },
});
