/** Reglas del carnet: estado de cada próxima dosis, sugerencia por esquema y avisos (RP-02, RP-03). */
import type { TipoTratamiento } from './catalogo';
import { diasEntre, sumarDias } from './fechas';

export type EstadoDosis = 'vencida' | 'hoy' | 'pronto' | 'al-dia' | 'sin-proxima' | 'cumplida';
export type EstadoCarnet = 'vencida' | 'pronto' | 'al-dia' | 'sin-dosis';

/** Días antes de la fecha en que una dosis pasa a «Por vencer». */
export const DIAS_PRONTO = 7;

export interface DosisBasica {
  id: number;
  nombre: string;
  tipo: string;
  fecha: string;
  proxima: string | null;
  /** 1 si ya se aplicó una dosis posterior del mismo producto (RP-03). */
  cumplida: number;
}

export interface Esquema {
  id?: number;
  especie: string;
  vacuna: string;
  tipo: string;
  intervalo_dias: number;
}

/** Estado de la próxima dosis de una aplicación. */
export function estadoDosis(d: Pick<DosisBasica, 'proxima' | 'cumplida'>, hoy: string, umbral = DIAS_PRONTO): EstadoDosis {
  if (d.cumplida) return 'cumplida';
  if (!d.proxima) return 'sin-proxima';
  const faltan = diasEntre(hoy, d.proxima);
  if (faltan < 0) return 'vencida';
  if (faltan === 0) return 'hoy';
  if (faltan <= umbral) return 'pronto';
  return 'al-dia';
}

/** Estado general del carnet de una mascota: el peor de sus dosis pendientes. */
export function estadoCarnet(dosis: Pick<DosisBasica, 'proxima' | 'cumplida'>[], hoy: string): EstadoCarnet {
  if (dosis.length === 0) return 'sin-dosis';
  const estados = dosis.map((d) => estadoDosis(d, hoy));
  if (estados.includes('vencida')) return 'vencida';
  if (estados.includes('hoy') || estados.includes('pronto')) return 'pronto';
  return 'al-dia';
}

export const TEXTO_ESTADO: Record<EstadoDosis | EstadoCarnet, string> = {
  vencida: 'Vencida',
  hoy: 'Toca hoy',
  pronto: 'Por vencer',
  'al-dia': 'Al día',
  'sin-proxima': 'Sin refuerzo',
  cumplida: 'Reemplazada',
  'sin-dosis': 'Sin dosis',
};

/** Nombre comparable: sin tildes, mayúsculas ni espacios de más. */
export function normalizarNombre(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Intervalo por defecto si no hay esquema para ese producto. */
export const INTERVALO_POR_TIPO: Record<TipoTratamiento, number | null> = {
  vacuna: 365,
  interna: 90,
  externa: 30,
  otro: null,
};

export type Sugerencia = { fecha: string; intervalo: number; origen: 'esquema' | 'tipo' } | null;

/**
 * Próxima dosis sugerida (HU-02): busca el esquema de la especie para ese producto y, si no hay,
 * usa el intervalo típico del tipo. El veterinario puede cambiarla (RP-02).
 */
export function sugerirProxima(fecha: string, especie: string, nombre: string, tipo: string, esquemas: Esquema[]): Sugerencia {
  const n = normalizarNombre(nombre);
  const esquema = n ? esquemas.find((e) => e.especie === especie && normalizarNombre(e.vacuna) === n) : undefined;
  if (esquema && esquema.intervalo_dias > 0) {
    return { fecha: sumarDias(fecha, esquema.intervalo_dias), intervalo: esquema.intervalo_dias, origen: 'esquema' };
  }
  const intervalo = INTERVALO_POR_TIPO[tipo as TipoTratamiento] ?? null;
  return intervalo ? { fecha: sumarDias(fecha, intervalo), intervalo, origen: 'tipo' } : null;
}

/** La próxima dosis (si se pone) tiene que ser posterior a la aplicación. */
export function validarProxima(fecha: string, proxima: string | null): string | undefined {
  if (!proxima) return undefined;
  if (diasEntre(fecha, proxima) <= 0) return 'Tiene que ser posterior a la fecha de aplicación';
  if (diasEntre(fecha, proxima) > 365 * 5) return 'Como máximo 5 años después';
  return undefined;
}

/**
 * RP-03: al aplicar una dosis, las aplicaciones anteriores del mismo producto quedan cumplidas
 * y su aviso se cancela. Devuelve los ids a marcar.
 */
export function dosisQueSeCumplen(anteriores: DosisBasica[], nueva: { nombre: string; fecha: string; id?: number }): number[] {
  const n = normalizarNombre(nueva.nombre);
  return anteriores
    .filter((d) => d.id !== nueva.id && !d.cumplida && normalizarNombre(d.nombre) === n && d.fecha <= nueva.fecha)
    .map((d) => d.id);
}

/** Dosis pendientes (no cumplidas, con próxima), de la más urgente a la más lejana. */
export function pendientes<T extends DosisBasica>(dosis: T[]): T[] {
  return dosis.filter((d) => !d.cumplida && d.proxima).sort((a, b) => (a.proxima! < b.proxima! ? -1 : a.proxima! > b.proxima! ? 1 : 0));
}

/** Próximas dosis de los próximos `dias`, agrupadas: vencidas, hoy y siguientes. */
export function agruparRecordatorios<T extends DosisBasica>(dosis: T[], hoy: string, dias = 14) {
  const lista = pendientes(dosis);
  return {
    vencidas: lista.filter((d) => d.proxima! < hoy),
    hoy: lista.filter((d) => d.proxima === hoy),
    proximas: lista.filter((d) => d.proxima! > hoy && diasEntre(hoy, d.proxima!) <= dias),
  };
}
