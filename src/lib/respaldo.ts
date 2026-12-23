import { cantidad } from './format';

/** Formato del respaldo: un JSON con todas las tablas de la clínica (F4-T2). */
export const TABLAS_RESPALDO = ['duenos', 'mascotas', 'vacunas', 'consultas', 'esquemas', 'reservas', 'ajustes'] as const;
export type TablaRespaldo = (typeof TABLAS_RESPALDO)[number];
export type Fila = Record<string, string | number | null>;

export interface Respaldo {
  app: 'VetCarnet';
  version: number;
  creado: string;
  tablas: Record<TablaRespaldo, Fila[]>;
}

export const VERSION_RESPALDO = 1;

export function armarRespaldo(tablas: Record<TablaRespaldo, Fila[]>, ahora = new Date()): Respaldo {
  return { app: 'VetCarnet', version: VERSION_RESPALDO, creado: ahora.toISOString(), tablas };
}

/** Lee el texto de un archivo de respaldo y explica qué está mal si no sirve. */
export function leerRespaldo(texto: string): { respaldo: Respaldo } | { error: string } {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return { error: 'El archivo no es un respaldo de VetCarnet (no es JSON).' };
  }
  const r = datos as Partial<Respaldo>;
  if (!r || r.app !== 'VetCarnet' || typeof r.tablas !== 'object' || r.tablas === null) return { error: 'El archivo no es un respaldo de VetCarnet.' };
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) return { error: 'El respaldo es de una versión más nueva de la app.' };
  for (const t of TABLAS_RESPALDO) {
    const filas = (r.tablas as Record<string, unknown>)[t];
    if (!Array.isArray(filas)) return { error: `Al respaldo le falta la tabla «${t}».` };
    if (filas.some((f) => typeof f !== 'object' || f === null || Array.isArray(f))) return { error: `La tabla «${t}» tiene filas dañadas.` };
  }
  return { respaldo: r as Respaldo };
}

export function nombreArchivoRespaldo(ahora = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `vetcarnet-respaldo-${ahora.getFullYear()}-${p(ahora.getMonth() + 1)}-${p(ahora.getDate())}.json`;
}

export function resumenRespaldo(r: Respaldo): string {
  return `${cantidad(r.tablas.mascotas.length, 'mascota')}, ${cantidad(r.tablas.duenos.length, 'tutor', 'tutores')}, ${cantidad(r.tablas.vacunas.length, 'dosis', 'dosis')}, ${cantidad(r.tablas.consultas.length, 'visita')} y ${cantidad(r.tablas.reservas.length, 'turno')}`;
}
