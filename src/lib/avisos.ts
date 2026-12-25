import { fechaCorta, relativo } from './fechas';
import { TEXTO_RESERVA, type EstadoReserva } from './reservas';

/** Avisos dentro de la app (la campana del inicio). Se arman a partir del estado de la base. */
export type TipoAviso = 'dosis' | 'turno' | 'reclamo';

export interface NuevoAviso {
  /** Única: el mismo hecho nunca genera dos avisos. */
  clave: string;
  /** 'personal' o `tutor:<id del tutor>`. */
  para: string;
  tipo: TipoAviso;
  titulo: string;
  mensaje: string;
  ruta: string | null;
}

export const paraTutor = (duenoId: number) => `tutor:${duenoId}`;
export const PARA_PERSONAL = 'personal';

type DosisAviso = { id: number; mascota_id: number; mascota: string; nombre: string; proxima: string | null; dueno_id: number };
type TurnoAviso = { id: number; mascota: string; tutor: string; estado: EstadoReserva; fecha: string; fecha_propuesta: string | null; actualizada: string; dueno_id: number };
type ReclamoAviso = { id: number; asunto: string; estado: string; actualizado: string; dueno_id: number | null; cuenta_id: number };

/** Dosis que vencen mañana o antes, para el personal y para el tutor de la mascota. */
export function avisosDeDosis(dosis: DosisAviso[], hoy: string): NuevoAviso[] {
  const salida: NuevoAviso[] = [];
  for (const d of dosis) {
    if (!d.proxima) continue;
    const vencida = d.proxima < hoy;
    const estado = vencida ? 'vencida' : 'proxima';
    const titulo = vencida ? `Dosis vencida: ${d.mascota}` : `${d.mascota} tiene una dosis ${relativo(d.proxima, hoy).toLowerCase()}`;
    const mensaje = `${d.nombre} · ${fechaCorta(d.proxima)}`;
    const ruta = `/mascota/${d.mascota_id}`;
    salida.push({ clave: `dosis-${estado}:${d.id}:${d.proxima}`, para: PARA_PERSONAL, tipo: 'dosis', titulo, mensaje, ruta });
    salida.push({ clave: `dosis-${estado}:${d.id}:${d.proxima}:t`, para: paraTutor(d.dueno_id), tipo: 'dosis', titulo, mensaje, ruta });
  }
  return salida;
}

/** Turnos: el pedido nuevo avisa a la clínica; la respuesta de la clínica avisa al tutor. */
export function avisosDeTurnos(turnos: TurnoAviso[]): NuevoAviso[] {
  const salida: NuevoAviso[] = [];
  for (const t of turnos) {
    const ruta = `/reserva/${t.id}`;
    if (t.estado === 'pendiente') {
      salida.push({ clave: `turno-pedido:${t.id}`, para: PARA_PERSONAL, tipo: 'turno', titulo: `Turno pedido para ${t.mascota}`, mensaje: `${t.tutor} pidió el ${fechaCorta(t.fecha)}`, ruta });
    } else if (t.estado === 'confirmada' || t.estado === 'propuesta' || t.estado === 'rechazada') {
      const fecha = t.estado === 'propuesta' && t.fecha_propuesta ? t.fecha_propuesta : t.fecha;
      const mensaje = t.estado === 'propuesta' ? `La clínica propone el ${fechaCorta(fecha)}` : `${TEXTO_RESERVA[t.estado]} · ${fechaCorta(fecha)}`;
      salida.push({ clave: `turno-${t.estado}:${t.id}:${t.actualizada}`, para: paraTutor(t.dueno_id), tipo: 'turno', titulo: `Tu turno de ${t.mascota}`, mensaje, ruta });
    }
  }
  return salida;
}

export const TEXTO_RECLAMO: Record<string, string> = { abierto: 'Recibido', revision: 'En revisión', resuelto: 'Resuelto' };

/** Reclamos: uno nuevo avisa a la clínica; el cambio de estado avisa a quien lo hizo. */
export function avisosDeReclamos(reclamos: ReclamoAviso[]): NuevoAviso[] {
  return reclamos.map((r) =>
    r.estado === 'abierto'
      ? { clave: `reclamo-nuevo:${r.id}`, para: PARA_PERSONAL, tipo: 'reclamo' as const, titulo: 'Reclamo nuevo', mensaje: r.asunto, ruta: `/reclamo/${r.id}` }
      : { clave: `reclamo-${r.estado}:${r.id}:${r.actualizado}`, para: `cuenta:${r.cuenta_id}`, tipo: 'reclamo' as const, titulo: `Tu reclamo: ${TEXTO_RECLAMO[r.estado] ?? r.estado}`, mensaje: r.asunto, ruta: `/reclamo/${r.id}` },
  );
}
