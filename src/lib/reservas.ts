/** Solicitudes de turno (HU-04): validación de la fecha (RP-04) y cambios de estado permitidos. */
import { fechaValida, diasEntre } from './fechas';

export type EstadoReserva = 'pendiente' | 'propuesta' | 'confirmada' | 'rechazada' | 'cancelada' | 'atendida';
export type AccionReserva = 'confirmar' | 'proponer' | 'rechazar' | 'aceptarPropuesta' | 'cancelar' | 'atender';

export const TEXTO_RESERVA: Record<EstadoReserva, string> = {
  pendiente: 'Pendiente',
  propuesta: 'Otra fecha propuesta',
  confirmada: 'Confirmada',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
  atendida: 'Atendida',
};

/** Días hacia adelante que se pueden pedir. */
export const MAXIMO_DIAS_RESERVA = 90;

export const MENSAJE_RP04 = 'Una fecha pasada no se puede pedir.';

/** Valida la fecha pedida o propuesta: existe, no es pasada (RP-04) y está dentro de los próximos 90 días. */
export function validarFechaReserva(fecha: string, hoy: string): string | undefined {
  if (!fecha.trim()) return 'Completa este campo';
  if (!fechaValida(fecha)) return 'Elige una fecha válida';
  const d = diasEntre(hoy, fecha);
  if (d < 0) return MENSAJE_RP04;
  if (d > MAXIMO_DIAS_RESERVA) return `Como máximo ${MAXIMO_DIAS_RESERVA} días adelante`;
  return undefined;
}

const TRANSICIONES: Record<EstadoReserva, Partial<Record<AccionReserva, EstadoReserva>>> = {
  pendiente: { confirmar: 'confirmada', proponer: 'propuesta', rechazar: 'rechazada', cancelar: 'cancelada' },
  propuesta: { aceptarPropuesta: 'confirmada', proponer: 'propuesta', rechazar: 'rechazada', cancelar: 'cancelada' },
  confirmada: { atender: 'atendida', cancelar: 'cancelada', proponer: 'propuesta' },
  rechazada: {},
  cancelada: {},
  atendida: {},
};

/** Quién puede hacer cada acción: la clínica responde, el tutor acepta o cancela. */
const DE_CLINICA: AccionReserva[] = ['confirmar', 'proponer', 'rechazar', 'atender', 'cancelar'];
const DE_TUTOR: AccionReserva[] = ['aceptarPropuesta', 'cancelar'];

export function siguienteEstado(estado: EstadoReserva, accion: AccionReserva): EstadoReserva | null {
  return TRANSICIONES[estado]?.[accion] ?? null;
}

export function accionesPosibles(estado: EstadoReserva, esClinica: boolean): AccionReserva[] {
  const propias = esClinica ? DE_CLINICA : DE_TUTOR;
  return propias.filter((a) => siguienteEstado(estado, a) !== null);
}

export function estaAbierta(estado: EstadoReserva): boolean {
  return estado === 'pendiente' || estado === 'propuesta' || estado === 'confirmada';
}

/** Fecha que vale para la agenda: la propuesta si la hay, si no la pedida. */
export function fechaVigente(r: { fecha: string; fecha_propuesta: string | null; estado: EstadoReserva }): string {
  return r.estado === 'propuesta' && r.fecha_propuesta ? r.fecha_propuesta : r.fecha;
}

/** Mensaje después de cada acción (el turno es masculino; los estados del chip, femeninos por «reserva»). */
export const MENSAJE_ACCION: Record<AccionReserva, string> = {
  confirmar: 'El turno quedó confirmado.',
  aceptarPropuesta: 'Aceptaste la nueva fecha: el turno quedó confirmado.',
  proponer: 'Le propusiste otra fecha al tutor; falta que la acepte.',
  rechazar: 'El pedido quedó rechazado.',
  cancelar: 'El turno quedó cancelado.',
  atender: 'El turno quedó como atendido.',
};
