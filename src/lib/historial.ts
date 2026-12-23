import { fechaConDia } from './fechas';

/** Un hecho del historial clínico: dosis aplicada o visita. */
export interface EventoHistorial {
  id: string;
  tipo: 'vacuna' | 'interna' | 'externa' | 'otro' | 'visita';
  fecha: string;
  titulo: string;
  detalle: string;
  mascota: string;
  mascotaId: number;
  /** Ruta del detalle. */
  ruta: string;
  monto?: number;
}

export type FiltroHistorial = 'todo' | 'vacuna' | 'desparasitacion' | 'visita' | 'otro';

export function pasaFiltro(e: EventoHistorial, filtro: FiltroHistorial): boolean {
  if (filtro === 'todo') return true;
  if (filtro === 'desparasitacion') return e.tipo === 'interna' || e.tipo === 'externa';
  return e.tipo === filtro;
}

const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Filtra por tipo y por texto (mascota, producto o motivo, sin importar tildes) y ordena de lo más nuevo a lo más viejo. */
export function filtrarHistorial(eventos: EventoHistorial[], filtro: FiltroHistorial, busqueda: string, orden: 'reciente' | 'antiguo' = 'reciente'): EventoHistorial[] {
  const q = sinTildes(busqueda.trim());
  const lista = eventos.filter((e) => pasaFiltro(e, filtro) && (!q || sinTildes(`${e.titulo} ${e.detalle} ${e.mascota}`).includes(q)));
  return lista.sort((a, b) => (orden === 'reciente' ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha)) || a.id.localeCompare(b.id));
}

/** Agrupa una lista ya ordenada por fecha con un título por día («Hoy», «Ayer» o la fecha con el día). */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[], hoy: string, ayer: string): { titulo: string; fecha: string; items: T[] }[] {
  const grupos: { titulo: string; fecha: string; items: T[] }[] = [];
  for (const item of lista) {
    const fecha = item.fecha.slice(0, 10);
    let g = grupos[grupos.length - 1];
    if (!g || g.fecha !== fecha) {
      const titulo = fecha === hoy ? 'Hoy' : fecha === ayer ? 'Ayer' : fechaConDia(fecha).replace(/^./, (c) => c.toUpperCase());
      g = { titulo, fecha, items: [] };
      grupos.push(g);
    }
    g.items.push(item);
  }
  return grupos;
}

/** Texto plano para compartir el historial filtrado. */
export function textoHistorial(eventos: EventoHistorial[], titulo: string): string {
  const lineas = eventos.map((e) => `${e.fecha} · ${e.mascota} · ${e.titulo}${e.detalle ? ` (${e.detalle})` : ''}`);
  return [titulo, '', ...lineas].join('\n');
}
