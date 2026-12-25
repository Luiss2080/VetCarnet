import * as Crypto from 'expo-crypto';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { aHex, codigoDesdeBytes, derivarHash, normalizarCodigo } from '../lib/cuenta';
import { hoyISO } from '../lib/fechas';
import type { Rol } from '../lib/roles';
import type { Sesion } from '../lib/sesion';
import { BASE_DEMO_CON_DATOS, BASE_DEMO_VACIA, DUENO_DEMO_TUTOR } from './demo';

/**
 * Cuentas locales (sin servidor). Viven en su propia base; los datos de cada clínica van en
 * otra base (`base`). Recepción y tutores trabajan sobre la base de su clínica.
 */
export const BASE_CUENTAS = 'vetcarnet-cuentas.db';

const MIGRACIONES_CUENTAS = [
  `CREATE TABLE cuentas (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     usuario TEXT NOT NULL UNIQUE COLLATE NOCASE,
     nombre TEXT NOT NULL,
     rol TEXT NOT NULL CHECK (rol IN ('veterinario', 'recepcion', 'tutor')),
     titular_id INTEGER REFERENCES cuentas(id) ON DELETE CASCADE,
     base TEXT NOT NULL,
     dueno_id INTEGER,
     sal TEXT NOT NULL,
     hash TEXT NOT NULL,
     sal_codigo TEXT,
     hash_codigo TEXT,
     creada TEXT NOT NULL
   );`,
];

export interface Cuenta {
  id: number;
  usuario: string;
  nombre: string;
  rol: Rol;
  titular_id: number | null;
  base: string;
  dueno_id: number | null;
  creada: string;
}

interface FilaCuenta extends Cuenta {
  sal: string;
  hash: string;
  sal_codigo: string | null;
  hash_codigo: string | null;
}

const COLUMNAS = 'id, usuario, nombre, rol, titular_id, base, dueno_id, creada';
const sha256 = (texto: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, texto);
const nuevaSal = () => aHex(Crypto.getRandomBytes(16));

let abierta: Promise<SQLiteDatabase> | null = null;

/** Abre (una sola vez) la base de cuentas y aplica sus migraciones. */
export function baseCuentas(): Promise<SQLiteDatabase> {
  if (!abierta) {
    abierta = (async () => {
      const db = await openDatabaseAsync(BASE_CUENTAS);
      await db.execAsync('PRAGMA foreign_keys = ON;');
      const v = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
      for (let i = v; i < MIGRACIONES_CUENTAS.length; i++) {
        await db.withTransactionAsync(async () => {
          await db.execAsync(MIGRACIONES_CUENTAS[i]);
          await db.execAsync(`PRAGMA user_version = ${i + 1}`);
        });
      }
      return db;
    })();
    abierta.catch(() => (abierta = null));
  }
  return abierta;
}

type NuevaCuenta = { usuario: string; nombre: string; rol: Rol; titular_id: number | null; base: string; dueno_id?: number | null; clave: string; codigo?: string };

async function insertar(db: SQLiteDatabase, c: NuevaCuenta): Promise<number> {
  const sal = nuevaSal();
  const hash = await derivarHash(sal, c.clave, sha256);
  let salCodigo: string | null = null;
  let hashCodigo: string | null = null;
  if (c.codigo) {
    salCodigo = nuevaSal();
    hashCodigo = await derivarHash(salCodigo, normalizarCodigo(c.codigo), sha256);
  }
  const r = await db.runAsync(
    `INSERT INTO cuentas (usuario, nombre, rol, titular_id, base, dueno_id, sal, hash, sal_codigo, hash_codigo, creada)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    c.usuario.trim(), c.nombre.trim(), c.rol, c.titular_id, c.base, c.dueno_id ?? null, sal, hash, salCodigo, hashCodigo, hoyISO(),
  );
  return r.lastInsertRowId;
}

export const ERROR_USUARIO_TOMADO = 'Ese usuario ya existe en este teléfono';

async function usuarioLibre(db: SQLiteDatabase, usuario: string) {
  const f = await db.getFirstAsync('SELECT id FROM cuentas WHERE usuario = ?', usuario.trim());
  if (f) throw new Error(ERROR_USUARIO_TOMADO);
}

/** Crea un veterinario titular con su propia base de clínica. Devuelve la cuenta y el código de recuperación. */
export async function crearVeterinario(d: { usuario: string; nombre: string; clave: string }): Promise<{ cuenta: Cuenta; codigo: string }> {
  const db = await baseCuentas();
  await usuarioLibre(db, d.usuario);
  const codigo = codigoDesdeBytes(Crypto.getRandomBytes(8));
  const base = `vetcarnet-${aHex(Crypto.getRandomBytes(6))}.db`;
  const id = await insertar(db, { ...d, rol: 'veterinario', titular_id: null, base, codigo });
  return { cuenta: (await obtenerCuenta(id))!, codigo };
}

/** El veterinario agrega una cuenta de recepción o el acceso de un tutor (ligado a su ficha). */
export async function crearCuentaEquipo(
  titularId: number,
  d: { usuario: string; nombre: string; clave: string; rol: 'recepcion' | 'tutor'; dueno_id?: number | null },
): Promise<Cuenta> {
  const db = await baseCuentas();
  await usuarioLibre(db, d.usuario);
  const titular = await obtenerCuenta(titularId);
  if (!titular || titular.rol !== 'veterinario') throw new Error('Solo el veterinario titular puede dar accesos');
  if (d.rol === 'tutor' && !d.dueno_id) throw new Error('Elige la ficha del tutor');
  const id = await insertar(db, { ...d, titular_id: titularId, base: titular.base });
  return (await obtenerCuenta(id))!;
}

/** Quita las cuentas de tutor que entraban con esta ficha (al borrar al tutor de la clínica). Devuelve cuántas. */
export async function quitarAccesosDeFicha(base: string, duenoId: number): Promise<number> {
  const db = await baseCuentas();
  return (await db.runAsync("DELETE FROM cuentas WHERE rol = 'tutor' AND base = ? AND dueno_id = ?", base, duenoId)).changes;
}

export async function obtenerCuenta(id: number): Promise<Cuenta | null> {
  const db = await baseCuentas();
  return db.getFirstAsync<Cuenta>(`SELECT ${COLUMNAS} FROM cuentas WHERE id = ?`, id);
}

export async function listarEquipo(titularId: number): Promise<Cuenta[]> {
  const db = await baseCuentas();
  return db.getAllAsync<Cuenta>(`SELECT ${COLUMNAS} FROM cuentas WHERE titular_id = ? ORDER BY rol, nombre`, titularId);
}

export async function eliminarCuentaEquipo(titularId: number, id: number): Promise<void> {
  const db = await baseCuentas();
  await db.runAsync('DELETE FROM cuentas WHERE id = ? AND titular_id = ?', id, titularId);
}

/** Usuario y contraseña correctos → cuenta; si no, null (sin decir cuál falló). */
export async function verificar(usuario: string, clave: string): Promise<Cuenta | null> {
  const db = await baseCuentas();
  const f = await db.getFirstAsync<FilaCuenta>('SELECT * FROM cuentas WHERE usuario = ?', usuario.trim());
  if (!f) return null;
  return (await derivarHash(f.sal, clave, sha256)) === f.hash ? sinSecretos(f) : null;
}

function sinSecretos(f: FilaCuenta): Cuenta {
  return { id: f.id, usuario: f.usuario, nombre: f.nombre, rol: f.rol, titular_id: f.titular_id, base: f.base, dueno_id: f.dueno_id, creada: f.creada };
}

export async function cambiarClave(id: number, actual: string, nueva: string): Promise<boolean> {
  const db = await baseCuentas();
  const f = await db.getFirstAsync<FilaCuenta>('SELECT * FROM cuentas WHERE id = ?', id);
  if (!f || (await derivarHash(f.sal, actual, sha256)) !== f.hash) return false;
  const sal = nuevaSal();
  await db.runAsync('UPDATE cuentas SET sal = ?, hash = ? WHERE id = ?', sal, await derivarHash(sal, nueva, sha256), id);
  return true;
}

/** Cambia el nombre que se muestra en la cuenta (perfil). */
export async function cambiarNombre(id: number, nombre: string): Promise<void> {
  const db = await baseCuentas();
  await db.runAsync('UPDATE cuentas SET nombre = ? WHERE id = ?', nombre.trim(), id);
}

/** El veterinario pone una contraseña nueva a una cuenta de su equipo (por ejemplo si la olvidó). */
export async function restablecerClaveEquipo(titularId: number, id: number, nueva: string): Promise<void> {
  const db = await baseCuentas();
  const sal = nuevaSal();
  await db.runAsync('UPDATE cuentas SET sal = ?, hash = ? WHERE id = ? AND titular_id = ?', sal, await derivarHash(sal, nueva, sha256), id, titularId);
}

export type ResultadoRecuperar = 'ok' | 'sin-cuenta' | 'sin-codigo' | 'codigo-incorrecto';

/** «¿Olvidaste tu contraseña?» sin servidor: el titular usa el código que recibió al crear la cuenta. */
export async function recuperarConCodigo(usuario: string, codigo: string, nueva: string): Promise<ResultadoRecuperar> {
  const db = await baseCuentas();
  const f = await db.getFirstAsync<FilaCuenta>('SELECT * FROM cuentas WHERE usuario = ?', usuario.trim());
  if (!f) return 'sin-cuenta';
  if (!f.sal_codigo || !f.hash_codigo) return 'sin-codigo';
  if ((await derivarHash(f.sal_codigo, normalizarCodigo(codigo), sha256)) !== f.hash_codigo) return 'codigo-incorrecto';
  const sal = nuevaSal();
  await db.runAsync('UPDATE cuentas SET sal = ?, hash = ? WHERE id = ?', sal, await derivarHash(sal, nueva, sha256), f.id);
  return 'ok';
}

/** Datos de sesión de una cuenta (para recepción y tutores, el titular es su veterinario). */
export async function sesionDe(c: Cuenta): Promise<Sesion> {
  const titular = c.titular_id ? await obtenerCuenta(c.titular_id) : c;
  return {
    cuentaId: c.id,
    usuario: c.usuario,
    nombre: c.nombre,
    rol: c.rol,
    base: c.base,
    titular: titular?.nombre ?? c.nombre,
    duenoId: c.rol === 'tutor' ? c.dueno_id : null,
  };
}

/** Cuentas de demostración (solo en desarrollo). Ver docs/CREDENCIALES.md. */
export const DEMO = {
  veterinaria: { usuario: 'veterinaria', nombre: 'Dra. Ana Salvatierra', clave: 'vet12345', codigo: 'ANAS-2026', base: BASE_DEMO_CON_DATOS },
  recepcion: { usuario: 'recepcion', nombre: 'Lucía Paz', clave: 'recep123' },
  tutor: { usuario: 'tutor', nombre: 'Carlos Ríos', clave: 'tutor123' },
  nueva: { usuario: 'nueva', nombre: 'Dr. Pablo Rivero', clave: 'nueva123', codigo: 'PABL-2026', base: BASE_DEMO_VACIA },
} as const;

/** Id de las cuentas demo de la clínica con datos (para sembrar sus reclamos). */
export async function idsCuentasDemo(): Promise<{ tutor: number | null; recepcion: number | null }> {
  const db = await baseCuentas();
  const id = async (u: string) => (await db.getFirstAsync<{ id: number }>('SELECT id FROM cuentas WHERE usuario = ? AND base = ?', u, DEMO.veterinaria.base))?.id ?? null;
  return { tutor: await id(DEMO.tutor.usuario), recepcion: await id(DEMO.recepcion.usuario) };
}

/** Siembra las cuentas de demostración si faltan (no toca las que ya existen). */
export async function sembrarCuentasDemo(): Promise<void> {
  const db = await baseCuentas();
  const id = async (u: string) => (await db.getFirstAsync<{ id: number }>('SELECT id FROM cuentas WHERE usuario = ?', u))?.id ?? null;
  let vet = await id(DEMO.veterinaria.usuario);
  if (vet === null) vet = await insertar(db, { ...DEMO.veterinaria, rol: 'veterinario', titular_id: null });
  if ((await id(DEMO.recepcion.usuario)) === null) {
    await insertar(db, { ...DEMO.recepcion, rol: 'recepcion', titular_id: vet, base: DEMO.veterinaria.base });
  }
  if ((await id(DEMO.tutor.usuario)) === null) {
    await insertar(db, { ...DEMO.tutor, rol: 'tutor', titular_id: vet, base: DEMO.veterinaria.base, dueno_id: DUENO_DEMO_TUTOR });
  }
  if ((await id(DEMO.nueva.usuario)) === null) await insertar(db, { ...DEMO.nueva, rol: 'veterinario', titular_id: null });
}
