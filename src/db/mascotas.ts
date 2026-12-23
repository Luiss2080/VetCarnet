import type { SQLiteDatabase } from 'expo-sqlite';

import { paraTutor } from '../lib/avisos';
import type { Mascota, MascotaLista, Tutor } from './tipos';

// ---------- Tutores (tabla `duenos`) ----------

export function listarTutores(db: SQLiteDatabase): Promise<Tutor[]> {
  return db.getAllAsync<Tutor>(
    `SELECT d.id, d.nombre, d.telefono, d.direccion, COUNT(m.id) AS mascotas
     FROM duenos d LEFT JOIN mascotas m ON m.dueno_id = d.id
     GROUP BY d.id ORDER BY d.nombre COLLATE NOCASE`,
  );
}

export function obtenerTutor(db: SQLiteDatabase, id: number): Promise<Tutor | null> {
  return db.getFirstAsync<Tutor>(
    `SELECT d.id, d.nombre, d.telefono, d.direccion, (SELECT COUNT(*) FROM mascotas WHERE dueno_id = d.id) AS mascotas
     FROM duenos d WHERE d.id = ?`,
    id,
  );
}

export type DatosTutor = { nombre: string; telefono: string; direccion: string };

export async function guardarTutor(db: SQLiteDatabase, d: DatosTutor, id?: number): Promise<number> {
  const valores = [d.nombre.trim(), d.telefono.trim() || null, d.direccion.trim() || null] as const;
  if (id) {
    await db.runAsync('UPDATE duenos SET nombre = ?, telefono = ?, direccion = ? WHERE id = ?', ...valores, id);
    return id;
  }
  return (await db.runAsync('INSERT INTO duenos (nombre, telefono, direccion) VALUES (?, ?, ?)', ...valores)).lastInsertRowId;
}

/**
 * Borra al tutor con sus mascotas, dosis, visitas y turnos (en cascada), y además sus reclamos y
 * los avisos que eran para él: sus datos personales no quedan en el teléfono.
 * La cuenta de acceso vive en otra base: la quita `quitarAccesosDeFicha` (src/db/cuentas.ts).
 */
export async function borrarTutor(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM reclamos WHERE dueno_id = ?', id);
    await db.runAsync('DELETE FROM avisos WHERE para = ?', paraTutor(id));
    await db.runAsync('DELETE FROM duenos WHERE id = ?', id);
  });
}

// ---------- Mascotas ----------

const SELECT_MASCOTA = `SELECT m.id, m.dueno_id, m.nombre, m.especie, m.raza, m.nacimiento, m.sexo, m.peso, m.color, m.notas, m.foto,
  d.nombre AS tutor, d.telefono FROM mascotas m JOIN duenos d ON d.id = m.dueno_id`;

/** Lista con la próxima dosis pendiente de cada mascota. `duenoId` limita a las de un tutor. */
export function listarMascotas(db: SQLiteDatabase, duenoId?: number | null): Promise<MascotaLista[]> {
  return db.getAllAsync<MascotaLista>(
    `SELECT m.id, m.dueno_id, m.nombre, m.especie, m.raza, m.nacimiento, m.sexo, m.peso, m.color, m.notas, m.foto,
       d.nombre AS tutor, d.telefono,
       (SELECT MIN(v.proxima) FROM vacunas v WHERE v.mascota_id = m.id AND v.cumplida = 0 AND v.proxima IS NOT NULL) AS proxima,
       (SELECT v.nombre FROM vacunas v WHERE v.mascota_id = m.id AND v.cumplida = 0 AND v.proxima IS NOT NULL ORDER BY v.proxima LIMIT 1) AS proxima_nombre,
       (SELECT COUNT(*) FROM vacunas v WHERE v.mascota_id = m.id) AS dosis
     FROM mascotas m JOIN duenos d ON d.id = m.dueno_id
     WHERE (? IS NULL OR m.dueno_id = ?)
     ORDER BY m.nombre COLLATE NOCASE, d.nombre COLLATE NOCASE`,
    duenoId ?? null, duenoId ?? null,
  );
}

export function obtenerMascota(db: SQLiteDatabase, id: number): Promise<Mascota | null> {
  return db.getFirstAsync<Mascota>(`${SELECT_MASCOTA} WHERE m.id = ?`, id);
}

/** RP-01: dos mascotas pueden llamarse igual; se avisa con quién coincide, sin impedirlo. */
export function homonimas(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<{ id: number; nombre: string; tutor: string; especie: string }[]> {
  return db.getAllAsync(
    `SELECT m.id, m.nombre, d.nombre AS tutor, m.especie FROM mascotas m JOIN duenos d ON d.id = m.dueno_id
     WHERE m.nombre = ? COLLATE NOCASE AND m.id <> ? ORDER BY d.nombre`,
    nombre.trim(), excluir ?? 0,
  );
}

export type DatosMascota = {
  dueno_id: number;
  nombre: string;
  especie: string;
  raza: string | null;
  sexo: string;
  nacimiento: string | null;
  peso: number | null;
  color: string | null;
  notas: string | null;
};

export async function guardarMascota(db: SQLiteDatabase, m: DatosMascota, id?: number): Promise<number> {
  const v = [m.dueno_id, m.nombre.trim(), m.especie, m.raza, m.sexo, m.nacimiento, m.peso, m.color, m.notas] as const;
  if (id) {
    await db.runAsync('UPDATE mascotas SET dueno_id = ?, nombre = ?, especie = ?, raza = ?, sexo = ?, nacimiento = ?, peso = ?, color = ?, notas = ? WHERE id = ?', ...v, id);
    return id;
  }
  return (await db.runAsync('INSERT INTO mascotas (dueno_id, nombre, especie, raza, sexo, nacimiento, peso, color, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', ...v)).lastInsertRowId;
}

/** Crea la mascota y, si hace falta, su tutor nuevo, en una sola transacción. */
export async function crearMascotaConTutor(db: SQLiteDatabase, tutor: DatosTutor, m: Omit<DatosMascota, 'dueno_id'>): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const duenoId = await guardarTutor(db, tutor);
    id = await guardarMascota(db, { ...m, dueno_id: duenoId });
  });
  return id;
}

export async function borrarMascota(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM mascotas WHERE id = ?', id);
}

export async function actualizarPeso(db: SQLiteDatabase, id: number, peso: number): Promise<void> {
  await db.runAsync('UPDATE mascotas SET peso = ? WHERE id = ?', peso, id);
}

/** Foto propia de la mascota (data URI comprimido) o null para volver a la ilustración de la especie. */
export async function guardarFotoMascota(db: SQLiteDatabase, id: number, foto: string | null): Promise<void> {
  await db.runAsync('UPDATE mascotas SET foto = ? WHERE id = ?', foto, id);
}
