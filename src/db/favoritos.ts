import type { SQLiteDatabase } from 'expo-sqlite';

/** Mascotas marcadas con estrella por una cuenta (cada persona tiene las suyas). */
export async function idsFavoritos(db: SQLiteDatabase, cuentaId: number): Promise<Set<number>> {
  const filas = await db.getAllAsync<{ mascota_id: number }>('SELECT mascota_id FROM favoritos WHERE cuenta_id = ?', cuentaId);
  return new Set(filas.map((f) => f.mascota_id));
}

export async function esFavorito(db: SQLiteDatabase, cuentaId: number, mascotaId: number): Promise<boolean> {
  return !!(await db.getFirstAsync('SELECT 1 AS si FROM favoritos WHERE cuenta_id = ? AND mascota_id = ?', cuentaId, mascotaId));
}

/** Marca o desmarca; devuelve el estado nuevo. */
export async function alternarFavorito(db: SQLiteDatabase, cuentaId: number, mascotaId: number): Promise<boolean> {
  if (await esFavorito(db, cuentaId, mascotaId)) {
    await db.runAsync('DELETE FROM favoritos WHERE cuenta_id = ? AND mascota_id = ?', cuentaId, mascotaId);
    return false;
  }
  await db.runAsync('INSERT OR IGNORE INTO favoritos (cuenta_id, mascota_id, creado) VALUES (?, ?, ?)', cuentaId, mascotaId, new Date().toISOString());
  return true;
}
