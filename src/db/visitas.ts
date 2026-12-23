import type { SQLiteDatabase } from 'expo-sqlite';

import { actualizarPeso } from './mascotas';
import type { Visita } from './tipos';

export function visitasDeMascota(db: SQLiteDatabase, mascotaId: number): Promise<Visita[]> {
  return db.getAllAsync<Visita>(
    'SELECT id, mascota_id, fecha, motivo, diagnostico, tratamiento, costo, peso FROM consultas WHERE mascota_id = ? ORDER BY fecha DESC, id DESC',
    mascotaId,
  );
}

export function obtenerVisita(db: SQLiteDatabase, id: number): Promise<Visita | null> {
  return db.getFirstAsync<Visita>('SELECT id, mascota_id, fecha, motivo, diagnostico, tratamiento, costo, peso FROM consultas WHERE id = ?', id);
}

/** Total gastado en visitas (RB-05: se calcula, no se escribe). */
export async function totalVisitas(db: SQLiteDatabase, mascotaId: number): Promise<number> {
  return (await db.getFirstAsync<{ v: number }>('SELECT COALESCE(SUM(costo), 0) AS v FROM consultas WHERE mascota_id = ?', mascotaId))?.v ?? 0;
}

export type DatosVisita = Omit<Visita, 'id'>;

export async function guardarVisita(db: SQLiteDatabase, v: DatosVisita, id?: number): Promise<number> {
  const valores = [v.mascota_id, v.fecha, v.motivo.trim(), v.diagnostico, v.tratamiento, Math.round(v.costo * 100) / 100, v.peso] as const;
  let r = id ?? 0;
  await db.withTransactionAsync(async () => {
    if (id) await db.runAsync('UPDATE consultas SET mascota_id = ?, fecha = ?, motivo = ?, diagnostico = ?, tratamiento = ?, costo = ?, peso = ? WHERE id = ?', ...valores, id);
    else r = (await db.runAsync('INSERT INTO consultas (mascota_id, fecha, motivo, diagnostico, tratamiento, costo, peso) VALUES (?, ?, ?, ?, ?, ?, ?)', ...valores)).lastInsertRowId;
    if (v.peso) await actualizarPeso(db, v.mascota_id, v.peso);
  });
  return r;
}

export async function borrarVisita(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM consultas WHERE id = ?', id);
}
