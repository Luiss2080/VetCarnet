import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

/**
 * Carga datos cada vez que la pantalla gana el foco (al volver de un formulario se ven los cambios).
 * Devuelve `datos` (null mientras carga), `error` y `recargar`.
 */
export function useDatos<T>(cargar: () => Promise<T>, deps: unknown[]) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const vivo = useRef(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fn = useCallback(cargar, deps);

  const recargar = useCallback(() => {
    setError(false);
    return fn()
      .then((d) => {
        if (vivo.current) setDatos(d);
      })
      .catch((e) => {
        console.error(e);
        if (vivo.current) setError(true);
      });
  }, [fn]);

  useFocusEffect(
    useCallback(() => {
      vivo.current = true;
      recargar();
      return () => {
        vivo.current = false;
      };
    }, [recargar]),
  );

  return { datos, error, recargar };
}
