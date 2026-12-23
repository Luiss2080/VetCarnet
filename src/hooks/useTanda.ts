import { useEffect, useState } from 'react';

import { TANDA, tanda } from '../lib/listas';

/**
 * Muestra la lista por tandas de 40. Vuelve a la primera tanda cuando cambia `clave`
 * (la búsqueda, el filtro o el orden), para no dibujar de golpe cientos de filas.
 */
export function useTanda<T>(lista: readonly T[], clave: string) {
  const [cuantas, setCuantas] = useState(TANDA);
  useEffect(() => setCuantas(TANDA), [clave]);
  const { visibles, quedan } = tanda(lista, cuantas);
  return { visibles, quedan, verMas: () => setCuantas((c) => c + TANDA) };
}
