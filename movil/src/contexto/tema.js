import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { coloresClaros, coloresOscuros } from '../constantes/colores';
import { guardar, leer } from '../servicios/almacen';

const CLAVE_TEMA = 'tema_preferencia'; // 'sistema' | 'claro' | 'oscuro'
const TemaContext = createContext(null);

export function TemaProvider({ children }) {
  const esquemaSistema = useColorScheme();
  const [modo, setModo] = useState('sistema');

  useEffect(() => {
    leer(CLAVE_TEMA)
      .then((guardado) => {
        if (guardado === 'claro' || guardado === 'oscuro' || guardado === 'sistema') {
          setModo(guardado);
        }
      })
      .catch(() => {});
  }, []);

  async function cambiarModo(nuevoModo) {
    setModo(nuevoModo);
    await guardar(CLAVE_TEMA, nuevoModo).catch(() => {});
  }

  const esOscuro = modo === 'oscuro' || (modo === 'sistema' && esquemaSistema === 'dark');
  const colores = esOscuro ? coloresOscuros : coloresClaros;
  const valor = useMemo(() => ({ colores, esOscuro, modo, cambiarModo }), [colores, esOscuro, modo]);

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}

export function useTema() {
  const ctx = useContext(TemaContext);
  if (!ctx) return { colores: coloresClaros, esOscuro: false, modo: 'claro', cambiarModo: () => {} };
  return ctx;
}
