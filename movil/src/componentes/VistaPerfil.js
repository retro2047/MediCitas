import { useState } from 'react';
import { View, Text, Modal, Pressable, Alert, StyleSheet, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Avatar } from './Avatar';
import { Pantalla } from './Pantalla';
import { Boton } from './Boton';
import { Campo } from './Campo';
import { useTema } from '../contexto/tema';
import { useSesion } from '../contexto/sesion';

export function VistaPerfil({ rol }) {
  const { perfil, cerrarSesion, pedirConSesion, recargarPerfil } = useSesion();
  const { colores, modo, cambiarModo } = useTema(); const estilos = crearEstilos(colores);
  
  const [modalCorreo, setModalCorreo] = useState(false);
  const [nuevoCorreo, setNuevoCorreo] = useState('');
  const [guardandoCorreo, setGuardandoCorreo] = useState(false);

  const [modalTelefono, setModalTelefono] = useState(false);
  const [nuevoTelefono, setNuevoTelefono] = useState('');
  const [guardandoTelefono, setGuardandoTelefono] = useState(false);

  const [modalPassword, setModalPassword] = useState(false);
  const [passwordActual, setPasswordActual] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');
  const [passwordConfirmar, setPasswordConfirmar] = useState('');
  const [guardandoPassword, setGuardandoPassword] = useState(false);

  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const esMedico = rol === 'medico';

  // Elegir una foto de la galería, recortarla cuadrada y subirla a la API
  async function handleCambiarFoto() {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4, // comprimida: suficiente para un avatar y sube rápido
      base64: true,
    });
    const foto = resultado.canceled ? null : resultado.assets?.[0];
    if (!foto?.base64) return;

    setSubiendoFoto(true);
    try {
      await pedirConSesion('PUT', '/auth/foto', { imagen: foto.base64 });
      await recargarPerfil();
    } catch (err) {
      Alert.alert('No se pudo cambiar la foto', err.message);
    } finally {
      setSubiendoFoto(false);
    }
  }

  function handleQuitarFoto() {
    Alert.alert('Quitar foto', '¿Quitar tu foto de perfil? Se mostrarán tus iniciales.', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Sí, quitar',
        style: 'destructive',
        onPress: async () => {
          setSubiendoFoto(true);
          try {
            await pedirConSesion('DELETE', '/auth/foto');
            await recargarPerfil();
          } catch (err) {
            Alert.alert('No se pudo quitar la foto', err.message);
          } finally {
            setSubiendoFoto(false);
          }
        },
      },
    ]);
  }

  async function handleGuardarCorreo() {
    const limpio = nuevoCorreo.trim();
    if (!limpio) {
      Alert.alert('Campo requerido', 'Ingresa el nuevo correo electrónico.');
      return;
    }
    setGuardandoCorreo(true);
    try {
      await pedirConSesion('PATCH', '/auth/correo', { correo: limpio });
      await recargarPerfil();
      setModalCorreo(false);
      setNuevoCorreo('');
      Alert.alert('Listo', 'Tu correo electrónico fue actualizado.');
    } catch (err) {
      Alert.alert('No se pudo actualizar', err.message);
    } finally {
      setGuardandoCorreo(false);
    }
  }

  async function handleGuardarTelefono() {
    const limpio = nuevoTelefono.trim();
    if (!limpio || limpio.length < 8) {
      Alert.alert('Teléfono inválido', 'Ingresa un número de teléfono válido.');
      return;
    }
    setGuardandoTelefono(true);
    try {
      await pedirConSesion('PATCH', '/auth/telefono', { telefono: limpio });
      await recargarPerfil();
      setModalTelefono(false);
      setNuevoTelefono('');
      Alert.alert('Listo', 'Tu teléfono fue actualizado.');
    } catch (err) {
      Alert.alert('No se pudo actualizar', err.message);
    } finally {
      setGuardandoTelefono(false);
    }
  }

  async function handleGuardarPassword() {
    if (!passwordActual || !passwordNueva || !passwordConfirmar) {
      Alert.alert('Campos incompletos', 'Completa todos los campos de contraseña.');
      return;
    }
    if (passwordNueva.length < 8) {
      Alert.alert('Contraseña corta', 'La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (passwordNueva !== passwordConfirmar) {
      Alert.alert('No coinciden', 'La confirmación no coincide con la nueva contraseña.');
      return;
    }

    setGuardandoPassword(true);
    try {
      await pedirConSesion('PATCH', '/auth/password', {
        passwordActual,
        passwordNueva,
      });
      setModalPassword(false);
      setPasswordActual('');
      setPasswordNueva('');
      setPasswordConfirmar('');
      Alert.alert('Listo', 'Tu contraseña fue actualizada correctamente.');
    } catch (err) {
      Alert.alert('No se pudo actualizar', err.message);
    } finally {
      setGuardandoPassword(false);
    }
  }
  const subtituloIdentidad = esMedico
    ? `Carnet: ${perfil?.carnet || '-'}${perfil?.edad ? ` • ${perfil.edad} años` : ''}`
    : `DUI: ${perfil?.dui || '-'}${perfil?.edad ? ` • ${perfil.edad} años` : ''}`;

  return (
    <Pantalla seccion={esMedico ? 'PERFIL MÉDICO' : 'MI PERFIL'} identidad={false}>
      <View style={[estilos.subCabecera, { backgroundColor: colores.superficie, borderColor: colores.borde }]}>
        <View style={estilos.filaMarca}>
          <View style={estilos.marcaIzq}>
            <View style={estilos.iconoMarca}>
              <Image
                source={require('../../assets/images/logo-UesMedic.png')}
                style={estilos.logoMini}
              />
            </View>
            <View>
              <Text style={estilos.marcaNombre}>MEDICITAS</Text>
              <Text style={estilos.marcaSub}>Centro Médico Integral · UES</Text>
            </View>
          </View>

          {!esMedico ? (
            <View style={estilos.campana}>
              <Feather
                name={perfil?.notificaciones ? 'bell' : 'bell-off'}
                size={18}
                color={colores.texto}
              />
            </View>
          ) : null}
        </View>

        <View style={estilos.filaUsuario}>
          <Pressable onPress={handleCambiarFoto} disabled={subiendoFoto}>
            <Avatar tamano={64} />
            <View style={estilos.insigniaCamara}>
              <Feather name="camera" size={12} color={colores.texto} />
            </View>
          </Pressable>
          <View style={estilos.infoUsuario}>
            <Text style={estilos.tituloPerfil}>
              {esMedico ? 'Perfil Médico' : 'Expediente clínico'}
            </Text>
            <Text style={estilos.subPerfil}>{subtituloIdentidad}</Text>
          </View>
        </View>

        <View style={estilos.filaFoto}>
          <Pressable onPress={handleCambiarFoto} disabled={subiendoFoto} style={estilos.botonFoto}>
            <Feather name="camera" size={14} color={colores.texto} />
            <Text style={estilos.textoBotonFoto}>
              {subiendoFoto ? 'Guardando...' : perfil?.foto_url ? 'Cambiar foto' : 'Agregar foto'}
            </Text>
          </Pressable>
          {perfil?.foto_url ? (
            <Pressable
              onPress={handleQuitarFoto}
              disabled={subiendoFoto}
              style={[estilos.botonFoto, { backgroundColor: colores.rojoClaro }]}
            >
              <Feather name="trash-2" size={14} color={colores.texto} />
              <Text style={estilos.textoBotonFoto}>Quitar foto</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {esMedico ? (
        <View style={estilos.cajaEspecialidad}>
          <Text style={estilos.textoEspecialidad}>
            Especialidad: {perfil?.especialidad || 'Medicina General'}
          </Text>
        </View>
      ) : null}

      <View style={estilos.filaAccion}>
        <View style={estilos.cajaDato}>
          <Text style={estilos.textoDato} numberOfLines={2}>
            <Text style={estilos.negrita}>Correo: </Text>
            {perfil?.correo || '-'}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setNuevoCorreo(perfil?.correo || '');
            setModalCorreo(true);
          }}
          style={estilos.botonLateral}
        >
          <Text style={estilos.textoBotonLateral}>Cambiar{'\n'}correo</Text>
        </Pressable>
      </View>

      {!esMedico ? (
        <View style={estilos.filaAccion}>
          <View style={estilos.cajaDato}>
            <Text style={estilos.textoDato}>
              <Text style={estilos.negrita}>Teléfono: </Text>
              {perfil?.telefono || '-'}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              setNuevoTelefono(perfil?.telefono || '');
              setModalTelefono(true);
            }}
            style={estilos.botonLateral}
          >
            <Text style={estilos.textoBotonLateral}>Cambiar{'\n'}teléfono</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={estilos.filaAccion}>
        <View style={estilos.cajaDato}>
          <Text style={estilos.textoDato}>
            <Text style={estilos.negrita}>Contraseña: </Text>
            •••••••••
          </Text>
        </View>
        <Pressable onPress={() => setModalPassword(true)} style={estilos.botonLateral}>
          <Text style={estilos.textoBotonLateral}>Cambiar{'\n'}contraseña</Text>
        </Pressable>
      </View>

      {!esMedico ? (
        <View style={estilos.cajaNotificaciones}>
          <Text style={estilos.textoDato}>
            <Text style={estilos.negrita}>Notificaciones: </Text>
            {perfil?.notificaciones ? 'Activadas' : 'Desactivadas'}
          </Text>
        </View>
      ) : null}
      <View style={[estilos.cajaDato, { marginTop: 14 }]}>
        <Text style={[estilos.textoDato, estilos.negrita, { marginBottom: 8 }]}>Apariencia</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { id: 'claro', label: 'Claro', icono: 'sun' },
            { id: 'oscuro', label: 'Oscuro', icono: 'moon' },
            { id: 'sistema', label: 'Automático', icono: 'smartphone' },
          ].map((op) => {
            const activo = modo === op.id;
            return (
              <Pressable
                key={op.id}
                onPress={() => cambiarModo(op.id)}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 10,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: colores.borde,
                  backgroundColor: activo ? colores.verdeClaro : colores.fondo,
                }}
              >
                <Feather name={op.icono} size={16} color={colores.texto} />
                <Text style={{ fontWeight: 'bold', fontSize: 13, color: colores.texto }}>{op.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
            
      <Boton titulo="Cerrar Sesión" onPress={cerrarSesion} style={estilos.botonCerrar} />

      <Modal visible={modalCorreo} transparent animationType="fade" onRequestClose={() => setModalCorreo(false)}>
        <View style={estilos.overlay}>
          <View style={estilos.modalCaja}>
            <Text style={estilos.modalTitulo}>Cambiar correo</Text>
            <Campo
              etiqueta="Nuevo correo electrónico"
              value={nuevoCorreo}
              onChangeText={setNuevoCorreo}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <View style={estilos.modalBotones}>
              <Boton titulo="Cancelar" peligro onPress={() => setModalCorreo(false)} style={estilos.btnFlex} />
              <Boton titulo="Guardar" cargando={guardandoCorreo} onPress={handleGuardarCorreo} style={estilos.btnFlex} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={modalTelefono} transparent animationType="fade" onRequestClose={() => setModalTelefono(false)}>
        <View style={estilos.overlay}>
          <View style={estilos.modalCaja}>
            <Text style={estilos.modalTitulo}>Cambiar teléfono</Text>
            <Campo
              etiqueta="Nuevo teléfono"
              value={nuevoTelefono}
              onChangeText={setNuevoTelefono}
              keyboardType="phone-pad"
              placeholder="Ej. 7777-1234"
            />
            <View style={estilos.modalBotones}>
              <Boton titulo="Cancelar" peligro onPress={() => setModalTelefono(false)} style={estilos.btnFlex} />
              <Boton titulo="Guardar" cargando={guardandoTelefono} onPress={handleGuardarTelefono} style={estilos.btnFlex} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={modalPassword} transparent animationType="fade" onRequestClose={() => setModalPassword(false)}>
        <View style={estilos.overlay}>
          <View style={estilos.modalCaja}>
            <Text style={estilos.modalTitulo}>Cambiar contraseña</Text>
            <Campo etiqueta="Contraseña actual" contrasena value={passwordActual} onChangeText={setPasswordActual} />
            <Campo etiqueta="Nueva contraseña (mín. 8 caracteres)" contrasena value={passwordNueva} onChangeText={setPasswordNueva} />
            <Campo etiqueta="Confirmar nueva contraseña" contrasena value={passwordConfirmar} onChangeText={setPasswordConfirmar} />
            <View style={estilos.modalBotones}>
              <Boton titulo="Cancelar" peligro onPress={() => setModalPassword(false)} style={estilos.btnFlex} />
              <Boton titulo="Guardar" cargando={guardandoPassword} onPress={handleGuardarPassword} style={estilos.btnFlex} />
            </View>
          </View>
        </View>
      </Modal>
    </Pantalla>
  );
            }

const crearEstilos = (colores) => StyleSheet.create({
  subCabecera: {
    backgroundColor: colores.superficie,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colores.borde,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  filaMarca: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  marcaIzq: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconoMarca: { width: 34, height: 34, borderRadius: 8, backgroundColor: colores.verdeOscuro, alignItems: 'center', justifyContent: 'center', padding: 3 },
  logoMini: { width: 26, height: 26, resizeMode: 'contain' },
  marcaNombre: { fontSize: 13, fontWeight: 'bold', color: colores.texto, letterSpacing: 0.4 },
  marcaSub: { fontSize: 11, color: colores.textoSuave },
  campana: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: colores.borde, backgroundColor: colores.fondo, alignItems: 'center', justifyContent: 'center' },
  filaUsuario: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  insigniaCamara: { position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: colores.verdeClaro, borderWidth: 2, borderColor: colores.borde, alignItems: 'center', justifyContent: 'center' },
  filaFoto: { flexDirection: 'row', gap: 8, marginTop: 12 },
  botonFoto: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colores.verdeClaro, borderWidth: 2, borderBottomWidth: 4, borderColor: colores.borde, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 },
  textoBotonFoto: { fontSize: 12.5, fontWeight: 'bold', color: colores.texto },
  infoUsuario: { flex: 1 },
  tituloPerfil: { fontSize: 18, fontWeight: 'bold', color: colores.texto },
  subPerfil: { fontSize: 13, color: colores.textoSuave, marginTop: 2 },
  cajaEspecialidad: { backgroundColor: colores.superficie, borderWidth: 2, borderBottomWidth: 5, borderColor: colores.borde, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 14, alignItems: 'center', marginBottom: 16 },
  textoEspecialidad: { fontSize: 15, fontWeight: 'bold', color: colores.texto, textAlign: 'center' },
  filaAccion: { flexDirection: 'row', alignItems: 'stretch', gap: 10, marginBottom: 14 },
  cajaDato: { flex: 1.7, backgroundColor: colores.superficie, borderWidth: 2, borderBottomWidth: 5, borderColor: colores.borde, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 14, justifyContent: 'center' },
  textoDato: { fontSize: 13.5, color: colores.texto },
  negrita: { fontWeight: 'bold' },
  botonLateral: { flex: 1, backgroundColor: colores.verdeClaro, borderWidth: 2, borderBottomWidth: 5, borderColor: colores.borde, borderRadius: 14, paddingHorizontal: 8, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  textoBotonLateral: { fontSize: 12.5, fontWeight: 'bold', color: colores.texto, textAlign: 'center', lineHeight: 16 },
  cajaNotificaciones: { width: '65%', backgroundColor: colores.superficie, borderWidth: 2, borderBottomWidth: 5, borderColor: colores.borde, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 14, marginBottom: 16 },
  botonCerrar: { marginTop: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 },
  modalCaja: { backgroundColor: colores.superficie, borderWidth: 2, borderBottomWidth: 5, borderColor: colores.borde, borderRadius: 16, padding: 18 },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: colores.texto, marginBottom: 14 },
  modalBotones: { flexDirection: 'row', gap: 10, marginTop: 6 },
  btnFlex: { flex: 1 },
});
  
