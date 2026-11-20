import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// En el teléfono usa SecureStore (cifrado por Android).
// En el navegador (para pruebas rápidas) usa localStorage.
const enWeb = Platform.OS === 'web';

export async function guardar(clave, valor) {
    if (enWeb) return localStorage.setItem(clave, valor);
    await SecureStore.setItemAsync(clave, valor);
}

export async function leer(clave) {
    if (enWeb) return localStorage.getItem(clave);
    return SecureStore.getItemAsync(clave);
}

export async function borrar(clave) {
    if (enWeb) return localStorage.removeItem(clave);
    await SecureStore.deleteItemAsync(clave);
}