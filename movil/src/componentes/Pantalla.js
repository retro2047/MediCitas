import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Encabezado } from './Encabezado';
import { useTema } from '../contexto/tema';
import { useSesion } from '../contexto/sesion';
import { TarjetaIdentidad } from './TarjetaIdentidad';

// identidad={false} oculta la franja con la foto (el Perfil ya tiene la suya)
export function Pantalla({ seccion, children, pie, identidad = true }) {
  const sesionCtx = useSesion();
  const enLinea = sesionCtx?.enLinea ?? true;
  const pendientesSync = sesionCtx?.pendientesSync ?? 0;
  const sincronizando = sesionCtx?.sincronizando ?? false;
  const sincronizarAhora = sesionCtx?.sincronizarAhora;
  const { colores } = useTema();
  
  return (
    <View style={[estilos.fondo, { backgroundColor: colores.fondo }]}>
      <Encabezado seccion={seccion} />
      {(!enLinea || pendientesSync > 0) && (
        <Pressable onPress={() => enLinea && sincronizarAhora?.()} style={[estilos.bannerOffline, { backgroundColor: colores.avisoOfflineFondo, borderBottomColor: colores.avisoOfflineBorde }]}>
          <Feather name={enLinea ? 'refresh-cw' : 'wifi-off'} size={15} color={colores.avisoOfflineTexto} />
          <Text style={[estilos.bannerTexto, { color: colores.avisoOfflineTexto }]}>
            {!enLinea
              ? `Sin conexión — mostrando datos guardados${pendientesSync > 0 ? ` (${pendientesSync} pendiente${pendientesSync > 1 ? 's' : ''})` : ''}`
              : sincronizando
              ? 'Sincronizando cambios pendientes...'
              : `${pendientesSync} cambio${pendientesSync > 1 ? 's' : ''} por sincronizar — toca aquí`}
          </Text>
        </Pressable>
      )}
      <ScrollView contentContainerStyle={estilos.contenido}>
        {identidad ? <TarjetaIdentidad /> : null}
        {children}
      </ScrollView>
      {pie ? <View style={estilos.pie}>{pie}</View> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1 },
  contenido: { padding: 16, paddingBottom: 24 },
  pie: { paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  bannerOffline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFF3CD',
    borderBottomWidth: 1.5,
    borderBottomColor: '#B8860B',
  },
  bannerTexto: { fontSize: 12, fontWeight: '600', color: '#5C4300', flex: 1 },
});
