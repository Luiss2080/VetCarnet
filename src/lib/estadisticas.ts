import { textoEspecie } from './catalogo';
import { TEXTO_RESERVA, type EstadoReserva } from './reservas';

export type Serie = { clave: string; etiqueta: string; valor: number };

/** Cuenta mascotas por especie y cuántas tienen el carnet al día (sin dosis vencidas). */
export function vacunacionPorEspecie(mascotas: { especie: string; proxima: string | null; dosis: number }[], hoy: string): { especie: string; etiqueta: string; total: number; alDia: number }[] {
  const mapa = new Map<string, { total: number; alDia: number }>();
  for (const m of mascotas) {
    const e = mapa.get(m.especie) ?? { total: 0, alDia: 0 };
    e.total += 1;
    if (m.dosis > 0 && (!m.proxima || m.proxima >= hoy)) e.alDia += 1;
    mapa.set(m.especie, e);
  }
  return [...mapa.entries()]
    .map(([especie, v]) => ({ especie, etiqueta: textoEspecie(especie), ...v }))
    .sort((a, b) => b.total - a.total || a.etiqueta.localeCompare(b.etiqueta));
}

const ORDEN_TURNOS: EstadoReserva[] = ['pendiente', 'propuesta', 'confirmada', 'atendida', 'rechazada', 'cancelada'];

export function turnosPorEstado(turnos: { estado: EstadoReserva }[]): Serie[] {
  return ORDEN_TURNOS.map((estado) => ({ clave: estado, etiqueta: TEXTO_RESERVA[estado], valor: turnos.filter((t) => t.estado === estado).length })).filter((s) => s.valor > 0);
}

/** Porcentaje de dosis programadas que se aplicaron a tiempo o siguen vigentes (0 a 100). */
export function cumplimiento(dosis: { proxima: string | null; cumplida: number }[], hoy: string): { porcentaje: number; vigentes: number; vencidas: number } {
  const programadas = dosis.filter((d) => d.proxima);
  const vencidas = programadas.filter((d) => !d.cumplida && d.proxima! < hoy).length;
  const vigentes = programadas.length - vencidas;
  return { porcentaje: programadas.length ? Math.round((vigentes / programadas.length) * 100) : 100, vigentes, vencidas };
}

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

/** Aplicaciones por mes de los últimos `meses` meses (incluido el actual). */
export function aplicacionesPorMes(fechas: string[], hoy: string, meses = 6): Serie[] {
  const [a, m] = hoy.split('-').map(Number);
  const series: Serie[] = [];
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date(a, m - 1 - i, 1);
    const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    series.push({ clave, etiqueta: MESES[d.getMonth()], valor: fechas.filter((f) => f.startsWith(clave)).length });
  }
  return series;
}
