import type { SQLiteDatabase } from 'expo-sqlite';

import { ESQUEMAS_BASE } from '../lib/catalogo';
import type { Esquema } from '../lib/carnet';
import { obtenerAjuste, guardarAjuste } from './ajustes';

export type EsquemaFila = Required<Esquema>;

export function listarEsquemas(db: SQLiteDatabase): Promise<EsquemaFila[]> {
  return db.getAllAsync<EsquemaFila>('SELECT id, especie, vacuna, tipo, intervalo_dias FROM esquemas ORDER BY especie, tipo, vacuna');
}

export const ERROR_ESQUEMA_REPETIDO = 'Ya hay un esquema con ese nombre para esa especie';

export async function guardarEsquema(db: SQLiteDatabase, e: Esquema): Promise<number> {
  const repetido = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM esquemas WHERE especie = ? AND vacuna = ? COLLATE NOCASE AND id <> ?',
    e.especie, e.vacuna.trim(), e.id ?? 0,
  );
  if (repetido) throw new Error(ERROR_ESQUEMA_REPETIDO);
  if (e.id) {
    await db.runAsync('UPDATE esquemas SET especie = ?, vacuna = ?, tipo = ?, intervalo_dias = ? WHERE id = ?', e.especie, e.vacuna.trim(), e.tipo, e.intervalo_dias, e.id);
    return e.id;
  }
  const r = await db.runAsync('INSERT INTO esquemas (especie, vacuna, tipo, intervalo_dias) VALUES (?, ?, ?, ?)', e.especie, e.vacuna.trim(), e.tipo, e.intervalo_dias);
  return r.lastInsertRowId;
}

export async function borrarEsquema(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM esquemas WHERE id = ?', id);
}

/** Primera vez: carga los esquemas sugeridos. Si la clínica los borra, no vuelven. */
export async function sembrarEsquemasBase(db: SQLiteDatabase): Promise<void> {
  if (await obtenerAjuste(db, 'esquemas_sembrados')) return;
  await db.withTransactionAsync(async () => {
    for (const e of ESQUEMAS_BASE) {
      await db.runAsync('INSERT OR IGNORE INTO esquemas (especie, vacuna, tipo, intervalo_dias) VALUES (?, ?, ?, ?)', e.especie, e.vacuna, e.tipo, e.intervalo_dias);
    }
    await guardarAjuste(db, 'esquemas_sembrados', '1');
  });
}
