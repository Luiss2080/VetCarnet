import { Chip, type TonoChip } from '../ui';
import { TEXTO_ESTADO, type EstadoCarnet, type EstadoDosis } from '../../lib/carnet';
import { TEXTO_RESERVA, type EstadoReserva } from '../../lib/reservas';

const TONO: Record<EstadoDosis | EstadoCarnet, TonoChip> = {
  vencida: 'peligro',
  hoy: 'aviso',
  pronto: 'aviso',
  'al-dia': 'exito',
  'sin-proxima': 'neutro',
  cumplida: 'neutro',
  'sin-dosis': 'info',
};

const ICONO = {
  vencida: 'alert-circle',
  hoy: 'today',
  pronto: 'time',
  'al-dia': 'checkmark-circle',
  'sin-proxima': 'remove-circle',
  cumplida: 'checkmark-done',
  'sin-dosis': 'add-circle',
} as const;

/** Estado de una dosis o de un carnet en píldora (texto + color + ícono). */
export function ChipEstado({ estado, texto }: { estado: EstadoDosis | EstadoCarnet; texto?: string }) {
  return <Chip tono={TONO[estado]} icono={ICONO[estado]} texto={texto ?? TEXTO_ESTADO[estado]} />;
}

const TONO_RESERVA: Record<EstadoReserva, TonoChip> = {
  pendiente: 'aviso',
  propuesta: 'info',
  confirmada: 'exito',
  rechazada: 'peligro',
  cancelada: 'neutro',
  atendida: 'neutro',
};

const ICONO_RESERVA = {
  pendiente: 'hourglass',
  propuesta: 'swap-horizontal',
  confirmada: 'checkmark-circle',
  rechazada: 'close-circle',
  cancelada: 'remove-circle',
  atendida: 'checkmark-done',
} as const;

export function ChipReserva({ estado }: { estado: EstadoReserva }) {
  return <Chip tono={TONO_RESERVA[estado]} icono={ICONO_RESERVA[estado]} texto={TEXTO_RESERVA[estado]} />;
}
