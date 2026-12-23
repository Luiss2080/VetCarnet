/**
 * Tema claro / oscuro. Las clases usan variantes `dark:` (paleta `noche` de tailwind.config.js); lo que va en
 * estilos en línea (fondo de las hojas, color de íconos y gráficos, la pila de navegación) toma los colores de `useTema()`.
 */
import { colorScheme, useColorScheme } from 'nativewind';

import type { ModoTema } from '../lib/preferencias';
import { colores } from './tokens';

export type { ModoTema };

export const MODOS_TEMA: { valor: ModoTema; texto: string; icono: 'sunny' | 'moon' | 'phone-portrait' }[] = [
  { valor: 'claro', texto: 'Claro', icono: 'sunny' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'moon' },
  { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait' },
];

export const PALETAS = {
  claro: {
    fondo: colores.fondo,
    superficie: colores.blanco,
    suave: colores.cianSuave,
    cian: colores.cianClaro,
    borde: colores.bordeCian,
    tinta: colores.tinta,
    gris: colores.gris,
    linea: colores.linea,
    marca: colores.oscuro,
    peligro: colores.peligro,
  },
  oscuro: {
    fondo: '#071A21',
    superficie: '#0F2731',
    suave: '#163642',
    cian: '#1A4452',
    borde: '#24576A',
    tinta: '#E6F4F7',
    gris: '#9DB7C1',
    linea: '#21424F',
    marca: '#67E8F9',
    peligro: '#FCA5A5',
  },
} as const;

export type Paleta = { [K in keyof (typeof PALETAS)['claro']]: string };

/** Valor que se pasa a NativeWind para cada modo elegido. */
export const esquemaDe = (modo: ModoTema) => (modo === 'claro' ? 'light' : modo === 'oscuro' ? 'dark' : 'system');

/** Aplica el modo a toda la app (clases dark: y useTema). */
export function aplicarTema(modo: ModoTema): void {
  try {
    colorScheme.set(esquemaDe(modo));
  } catch (e) {
    console.error(e);
  }
}

/** Paleta del tema que se ve ahora. */
export function useTema(): { oscuro: boolean; c: Paleta } {
  const { colorScheme: actual } = useColorScheme();
  const oscuro = actual === 'dark';
  return { oscuro, c: oscuro ? PALETAS.oscuro : PALETAS.claro };
}
