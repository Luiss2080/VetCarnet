import { useSyncExternalStore } from 'react';

import { guardar, leer } from './almacen';

/** Preferencias de este teléfono (no viajan en el respaldo). */
export interface Preferencias {
  /** Generar avisos dentro de la app (la campana del inicio). */
  avisosApp: boolean;
  /** Apaga las animaciones aunque el sistema no lo pida. */
  reducirAnimaciones: boolean;
  /** Ventana que muestran los recordatorios al abrirse. */
  diasRecordatorio: 7 | 14 | 30;
  /** Textos un poco más grandes en listas y fichas. */
  textoGrande: boolean;
  /** Ya vio la bienvenida guiada. */
  bienvenidaVista: boolean;
}

const CLAVE = 'vetcarnet_preferencias';
export const PREFERENCIAS_BASE: Preferencias = { avisosApp: true, reducirAnimaciones: false, diasRecordatorio: 7, textoGrande: false, bienvenidaVista: false };

let actuales: Preferencias = PREFERENCIAS_BASE;
let cargadas = false;
const oyentes = new Set<() => void>();

/** Mezcla lo guardado con los valores por defecto (descarta claves y valores desconocidos). */
export function leerPreferencias(texto: string | null): Preferencias {
  if (!texto) return PREFERENCIAS_BASE;
  try {
    const d = JSON.parse(texto) as Partial<Preferencias>;
    return {
      avisosApp: typeof d.avisosApp === 'boolean' ? d.avisosApp : PREFERENCIAS_BASE.avisosApp,
      reducirAnimaciones: d.reducirAnimaciones === true,
      diasRecordatorio: d.diasRecordatorio === 14 || d.diasRecordatorio === 30 ? d.diasRecordatorio : 7,
      textoGrande: d.textoGrande === true,
      bienvenidaVista: d.bienvenidaVista === true,
    };
  } catch {
    return PREFERENCIAS_BASE;
  }
}

export async function cargarPreferencias(): Promise<Preferencias> {
  if (!cargadas) {
    actuales = leerPreferencias(await leer(CLAVE).catch(() => null));
    cargadas = true;
    oyentes.forEach((o) => o());
  }
  return actuales;
}

export async function cambiarPreferencias(cambios: Partial<Preferencias>): Promise<void> {
  actuales = { ...actuales, ...cambios };
  oyentes.forEach((o) => o());
  await guardar(CLAVE, JSON.stringify(actuales)).catch(() => undefined);
}

export const preferenciasActuales = () => actuales;

/** Preferencias reactivas: la pantalla se actualiza al cambiarlas. */
export function usePreferencias(): Preferencias {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      if (!cargadas) cargarPreferencias().catch(() => undefined);
      return () => oyentes.delete(o);
    },
    () => actuales,
    () => actuales,
  );
}

/** Factor de tamaño de letra según la preferencia. */
export function useEscalaTexto(): number {
  return usePreferencias().textoGrande ? 1.12 : 1;
}
