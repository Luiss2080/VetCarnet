import type { SQLiteDatabase } from 'expo-sqlite';

import { dosisQueSeCumplen } from '../lib/carnet';
import { hoyISO } from '../lib/fechas';
import { cancelarAviso } from '../lib/notificaciones';
import { actualizarPeso } from './mascotas';
import type { Dosis, DosisConMascota } from './tipos';

const COLUMNAS = 'v.id, v.mascota_id, v.nombre, v.tipo, v.fecha, v.proxima, v.lote, v.peso, v.nota, v.aplicada_por, v.cumplida, v.aviso_id, v.avisado';

export function dosisDeMascota(db: SQLiteDatabase, mascotaId: number): Promise<Dosis[]> {
  return db.getAllAsync<Dosis>(`SELECT ${COLUMNAS} FROM vacunas v WHERE v.mascota_id = ? ORDER BY v.fecha DESC, v.id DESC`, mascotaId);
}

export function obtenerDosis(db: SQLiteDatabase, id: number): Promise<DosisConMascota | null> {
  return db.getFirstAsync<DosisConMascota>(
    `SELECT ${COLUMNAS}, m.nombre AS mascota, m.especie, d.nombre AS tutor, d.telefono, m.dueno_id
     FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id JOIN duenos d ON d.id = m.dueno_id WHERE v.id = ?`,
    id,
  );
}

/** Dosis pendientes (no cumplidas con próxima fecha) entre dos fechas; `duenoId` limita a un tutor. */
export function dosisPendientes(db: SQLiteDatabase, opciones: { hasta?: string; desde?: string; duenoId?: number | null } = {}): Promise<DosisConMascota[]> {
  return db.getAllAsync<DosisConMascota>(
    `SELECT ${COLUMNAS}, m.nombre AS mascota, m.especie, d.nombre AS tutor, d.telefono, m.dueno_id
     FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id JOIN duenos d ON d.id = m.dueno_id
     WHERE v.cumplida = 0 AND v.proxima IS NOT NULL
       AND (? IS NULL OR v.proxima >= ?) AND (? IS NULL OR v.proxima <= ?) AND (? IS NULL OR m.dueno_id = ?)
     ORDER BY v.proxima, m.nombre`,
    opciones.desde ?? null, opciones.desde ?? null, opciones.hasta ?? null, opciones.hasta ?? null, opciones.duenoId ?? null, opciones.duenoId ?? null,
  );
}

/** Últimas aplicaciones registradas en la clínica. */
export function ultimasAplicaciones(db: SQLiteDatabase, limite = 5, duenoId?: number | null): Promise<DosisConMascota[]> {
  return db.getAllAsync<DosisConMascota>(
    `SELECT ${COLUMNAS}, m.nombre AS mascota, m.especie, d.nombre AS tutor, d.telefono, m.dueno_id
     FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id JOIN duenos d ON d.id = m.dueno_id
     WHERE (? IS NULL OR m.dueno_id = ?)
     ORDER BY v.fecha DESC, v.id DESC LIMIT ?`,
    duenoId ?? null, duenoId ?? null, limite,
  );
}

export type DatosDosis = {
  mascota_id: number;
  nombre: string;
  tipo: string;
  fecha: string;
  proxima: string | null;
  lote: string | null;
  peso: number | null;
  nota: string | null;
  aplicada_por: string | null;
};

/**
 * Registra (o edita) una aplicación. RP-03: las aplicaciones anteriores del mismo producto quedan
 * cumplidas y se cancela su aviso. Si trae peso, actualiza el de la mascota.
 */
export async function guardarDosis(db: SQLiteDatabase, d: DatosDosis, id?: number): Promise<{ id: number; cumplidas: number }> {
  let nuevoId = id ?? 0;
  let avisosACancelar: string[] = [];
  let cumplidas = 0;
  await db.withTransactionAsync(async () => {
    const v = [d.mascota_id, d.nombre.trim(), d.tipo, d.fecha, d.proxima, d.lote, d.peso, d.nota] as const;
    if (id) {
      await db.runAsync('UPDATE vacunas SET mascota_id = ?, nombre = ?, tipo = ?, fecha = ?, proxima = ?, lote = ?, peso = ?, nota = ?, avisado = NULL WHERE id = ?', ...v, id);
    } else {
      nuevoId = (await db.runAsync('INSERT INTO vacunas (mascota_id, nombre, tipo, fecha, proxima, lote, peso, nota, aplicada_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', ...v, d.aplicada_por)).lastInsertRowId;
    }
    const anteriores = await dosisDeMascota(db, d.mascota_id);
    const ids = dosisQueSeCumplen(anteriores, { nombre: d.nombre, fecha: d.fecha, id: nuevoId });
    cumplidas = ids.length;
    avisosACancelar = anteriores.filter((a) => ids.includes(a.id) && a.aviso_id).map((a) => a.aviso_id!);
    for (const x of ids) await db.runAsync('UPDATE vacunas SET cumplida = 1, aviso_id = NULL WHERE id = ?', x);
    if (d.peso && d.fecha === hoyISO()) await actualizarPeso(db, d.mascota_id, d.peso);
  });
  for (const a of avisosACancelar) await cancelarAviso(a);
  return { id: nuevoId, cumplidas };
}

export async function borrarDosis(db: SQLiteDatabase, id: number): Promise<void> {
  const d = await db.getFirstAsync<{ aviso_id: string | null }>('SELECT aviso_id FROM vacunas WHERE id = ?', id);
  await db.runAsync('DELETE FROM vacunas WHERE id = ?', id);
  if (d?.aviso_id) await cancelarAviso(d.aviso_id);
}

/** Marca que ya se avisó al tutor (hoy). */
export async function marcarAvisado(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE vacunas SET avisado = ? WHERE id = ?', hoyISO(), id);
}

/** Corre la próxima fecha (el veterinario puede cambiar la fecha sugerida, RP-02). */
export async function posponerDosis(db: SQLiteDatabase, id: number, nueva: string): Promise<void> {
  await db.runAsync('UPDATE vacunas SET proxima = ?, avisado = NULL WHERE id = ?', nueva, id);
}

export async function guardarAvisoId(db: SQLiteDatabase, id: number, avisoId: string | null): Promise<void> {
  await db.runAsync('UPDATE vacunas SET aviso_id = ? WHERE id = ?', avisoId, id);
}
