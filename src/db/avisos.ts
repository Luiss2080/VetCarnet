import type { SQLiteDatabase } from 'expo-sqlite';

import { avisosDeDosis, avisosDeReclamos, avisosDeTurnos, PARA_PERSONAL, paraTutor, type NuevoAviso, type TipoAviso } from '../lib/avisos';
import { sumarDias } from '../lib/fechas';
import type { EstadoReserva } from '../lib/reservas';

export interface Aviso {
  id: number;
  clave: string;
  para: string;
  tipo: TipoAviso;
  titulo: string;
  mensaje: string;
  ruta: string | null;
  creado: string;
  leido: number;
}

/** Destinatarios que ve una sesión: el personal ve lo de la clínica; el tutor lo suyo; todos lo de su cuenta. */
export function destinatarios(s: { rol: string; duenoId: number | null; cuentaId: number }): string[] {
  const propios = [`cuenta:${s.cuentaId}`];
  if (s.rol === 'tutor') return s.duenoId ? [paraTutor(s.duenoId), ...propios] : propios;
  return [PARA_PERSONAL, ...propios];
}

async function insertar(db: SQLiteDatabase, avisos: NuevoAviso[], ahora: string): Promise<void> {
  for (const a of avisos) {
    await db.runAsync('INSERT OR IGNORE INTO avisos (clave, para, tipo, titulo, mensaje, ruta, creado) VALUES (?, ?, ?, ?, ?, ?, ?)', a.clave, a.para, a.tipo, a.titulo, a.mensaje, a.ruta, ahora);
  }
}

/** Revisa dosis, turnos y reclamos y agrega los avisos que falten (nunca repite uno). */
export async function sincronizarAvisos(db: SQLiteDatabase, hoy: string, ahora = new Date().toISOString()): Promise<void> {
  const [dosis, turnos, reclamos] = await Promise.all([
    db.getAllAsync<{ id: number; mascota_id: number; mascota: string; nombre: string; proxima: string | null; dueno_id: number }>(
      `SELECT v.id, v.mascota_id, m.nombre AS mascota, v.nombre, v.proxima, m.dueno_id
       FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id
       WHERE v.cumplida = 0 AND v.proxima IS NOT NULL AND v.proxima <= ? AND v.proxima >= ?`,
      sumarDias(hoy, 1), sumarDias(hoy, -60),
    ),
    db.getAllAsync<{ id: number; mascota: string; tutor: string; estado: EstadoReserva; fecha: string; fecha_propuesta: string | null; actualizada: string; dueno_id: number }>(
      `SELECT r.id, m.nombre AS mascota, d.nombre AS tutor, r.estado, r.fecha, r.fecha_propuesta, r.actualizada, m.dueno_id
       FROM reservas r JOIN mascotas m ON m.id = r.mascota_id JOIN duenos d ON d.id = m.dueno_id
       WHERE r.fecha >= ?`,
      sumarDias(hoy, -30),
    ),
    db.getAllAsync<{ id: number; asunto: string; estado: string; actualizado: string; dueno_id: number | null; cuenta_id: number }>(
      'SELECT id, asunto, estado, actualizado, dueno_id, cuenta_id FROM reclamos',
    ),
  ]);
  const nuevos = [...avisosDeDosis(dosis, hoy), ...avisosDeTurnos(turnos), ...avisosDeReclamos(reclamos)];
  await db.withTransactionAsync(() => insertar(db, nuevos, ahora));
}

function lugares(para: string[]) {
  return para.map(() => '?').join(', ');
}

export function listarAvisos(db: SQLiteDatabase, para: string[]): Promise<Aviso[]> {
  return db.getAllAsync<Aviso>(`SELECT * FROM avisos WHERE leido < 2 AND para IN (${lugares(para)}) ORDER BY creado DESC, id DESC LIMIT 200`, ...para);
}

export async function contarNoLeidos(db: SQLiteDatabase, para: string[]): Promise<number> {
  const f = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM avisos WHERE leido = 0 AND para IN (${lugares(para)})`, ...para);
  return f?.n ?? 0;
}

export async function marcarLeido(db: SQLiteDatabase, id: number, leido = true): Promise<void> {
  await db.runAsync('UPDATE avisos SET leido = ? WHERE id = ?', leido ? 1 : 0, id);
}

export async function marcarTodosLeidos(db: SQLiteDatabase, para: string[]): Promise<void> {
  await db.runAsync(`UPDATE avisos SET leido = 1 WHERE leido = 0 AND para IN (${lugares(para)})`, ...para);
}

/** Borra el aviso; la clave queda guardada en `leido = 2` para que no vuelva a aparecer. */
export async function ocultarAviso(db: SQLiteDatabase, id: number): Promise<number> {
  const previo = (await db.getFirstAsync<{ leido: number }>('SELECT leido FROM avisos WHERE id = ?', id))?.leido ?? 0;
  await db.runAsync('UPDATE avisos SET leido = 2 WHERE id = ?', id);
  return previo;
}

/** Deshace `ocultarAviso`. */
export async function restaurarAviso(db: SQLiteDatabase, id: number, leido: number): Promise<void> {
  await db.runAsync('UPDATE avisos SET leido = ? WHERE id = ?', leido, id);
}
