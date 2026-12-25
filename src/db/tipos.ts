import type { EstadoReserva } from '../lib/reservas';

export interface Tutor {
  id: number;
  nombre: string;
  telefono: string | null;
  direccion: string | null;
  mascotas: number;
}

export interface Mascota {
  id: number;
  dueno_id: number;
  nombre: string;
  especie: string;
  raza: string | null;
  nacimiento: string | null;
  sexo: string;
  peso: number | null;
  color: string | null;
  notas: string | null;
  /** Foto propia (data URI); si falta se muestra la ilustración de la especie. */
  foto?: string | null;
  tutor: string;
  telefono: string | null;
}

/** Mascota de una lista, con su próxima dosis pendiente. */
export interface MascotaLista extends Mascota {
  proxima: string | null;
  proxima_nombre: string | null;
  dosis: number;
}

export interface Dosis {
  id: number;
  mascota_id: number;
  nombre: string;
  tipo: string;
  fecha: string;
  proxima: string | null;
  lote: string | null;
  peso: number | null;
  nota: string | null;
  aplicada_por: string | null;
  cumplida: number;
  aviso_id: string | null;
  avisado: string | null;
}

/** Dosis con los datos de la mascota y del tutor (recordatorios, agenda). */
export interface DosisConMascota extends Dosis {
  mascota: string;
  especie: string;
  tutor: string;
  telefono: string | null;
  dueno_id: number;
}

export interface Visita {
  id: number;
  mascota_id: number;
  fecha: string;
  motivo: string;
  diagnostico: string | null;
  tratamiento: string | null;
  costo: number;
  peso: number | null;
}

export interface Reserva {
  id: number;
  mascota_id: number;
  fecha: string;
  franja: string;
  motivo: string | null;
  estado: EstadoReserva;
  fecha_propuesta: string | null;
  respuesta: string | null;
  pedida_por: string | null;
  creada: string;
  actualizada: string;
  mascota: string;
  especie: string;
  tutor: string;
  telefono: string | null;
  dueno_id: number;
}
