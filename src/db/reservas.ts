import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/fechas';
import { siguienteEstado, type AccionReserva, type EstadoReserva } from '../lib/reservas';
import type { Reserva } from './tipos';

const SELECT = `SELECT r.id, r.mascota_id, r.fecha, r.franja, r.motivo, r.estado, r.fecha_propuesta, r.respuesta, r.pedida_por, r.creada, r.actualizada,
  m.nombre AS mascota, m.especie, d.nombre AS tutor, d.telefono, m.dueno_id
  FROM reservas r JOIN mascotas m ON m.id = r.mascota_id JOIN duenos d ON d.id = m.dueno_id`;

export function listarReservas(db: SQLiteDatabase, duenoId?: number | null): Promise<Reserva[]> {
  return db.getAllAsync<Reserva>(`${SELECT} WHERE (? IS NULL OR m.dueno_id = ?) ORDER BY r.actualizada DESC, r.id DESC`, duenoId ?? null, duenoId ?? null);
}

export function reservasDeMascota(db: SQLiteDatabase, mascotaId: number): Promise<Reserva[]> {
  return db.getAllAsync<Reserva>(`${SELECT} WHERE r.mascota_id = ? ORDER BY r.fecha DESC`, mascotaId);
}

export function obtenerReserva(db: SQLiteDatabase, id: number): Promise<Reserva | null> {
  return db.getFirstAsync<Reserva>(`${SELECT} WHERE r.id = ?`, id);
}

/** Turnos abiertos (pendientes, propuestos o confirmados) cuya fecha vigente cae entre dos días. */
export function turnosEntre(db: SQLiteDatabase, desde: string, hasta: string, duenoId?: number | null): Promise<Reserva[]> {
  return db.getAllAsync<Reserva>(
    `${SELECT} WHERE r.estado IN ('pendiente', 'propuesta', 'confirmada')
       AND (CASE WHEN r.estado = 'propuesta' AND r.fecha_propuesta IS NOT NULL THEN r.fecha_propuesta ELSE r.fecha END) BETWEEN ? AND ?
       AND (? IS NULL OR m.dueno_id = ?)
     ORDER BY (CASE WHEN r.estado = 'propuesta' AND r.fecha_propuesta IS NOT NULL THEN r.fecha_propuesta ELSE r.fecha END), r.franja`,
    desde, hasta, duenoId ?? null, duenoId ?? null,
  );
}

export async function contarPendientes(db: SQLiteDatabase, duenoId?: number | null): Promise<number> {
  const estado = duenoId ? 'propuesta' : 'pendiente';
  return (
    (await db.getFirstAsync<{ n: number }>(
      'SELECT COUNT(*) AS n FROM reservas r JOIN mascotas m ON m.id = r.mascota_id WHERE r.estado = ? AND (? IS NULL OR m.dueno_id = ?)',
      estado, duenoId ?? null, duenoId ?? null,
    ))?.n ?? 0
  );
}

export async function crearReserva(
  db: SQLiteDatabase,
  r: { mascota_id: number; fecha: string; franja: string; motivo: string | null; pedida_por: string },
): Promise<number> {
  const ahora = new Date().toISOString();
  return (
    await db.runAsync(
      "INSERT INTO reservas (mascota_id, fecha, franja, motivo, estado, pedida_por, creada, actualizada) VALUES (?, ?, ?, ?, 'pendiente', ?, ?, ?)",
      r.mascota_id, r.fecha, r.franja, r.motivo, r.pedida_por, ahora, ahora,
    )
  ).lastInsertRowId;
}

/** Aplica una acción de la bandeja si el estado lo permite; si no, lanza un error. */
export async function cambiarReserva(
  db: SQLiteDatabase,
  id: number,
  accion: AccionReserva,
  extra: { fechaPropuesta?: string; respuesta?: string } = {},
): Promise<EstadoReserva> {
  const r = await db.getFirstAsync<{ estado: EstadoReserva; fecha: string; fecha_propuesta: string | null }>('SELECT estado, fecha, fecha_propuesta FROM reservas WHERE id = ?', id);
  if (!r) throw new Error('El turno ya no existe');
  const nuevo = siguienteEstado(r.estado, accion);
  if (!nuevo) throw new Error('Este turno ya no se puede cambiar así');
  // Al aceptar una propuesta, la fecha propuesta pasa a ser la del turno.
  const fecha = accion === 'aceptarPropuesta' && r.fecha_propuesta ? r.fecha_propuesta : r.fecha;
  const propuesta = accion === 'proponer' ? extra.fechaPropuesta ?? null : accion === 'aceptarPropuesta' ? null : r.fecha_propuesta;
  await db.runAsync(
    'UPDATE reservas SET estado = ?, fecha = ?, fecha_propuesta = ?, respuesta = COALESCE(?, respuesta), actualizada = ? WHERE id = ?',
    nuevo, fecha, propuesta, extra.respuesta ?? null, new Date().toISOString(), id,
  );
  return nuevo;
}

/** Los turnos confirmados de días ya pasados se dan por atendidos al abrir la bandeja. */
export async function cerrarTurnosPasados(db: SQLiteDatabase): Promise<void> {
  await db.runAsync("UPDATE reservas SET estado = 'atendida', actualizada = ? WHERE estado = 'confirmada' AND fecha < ?", new Date().toISOString(), hoyISO());
}
