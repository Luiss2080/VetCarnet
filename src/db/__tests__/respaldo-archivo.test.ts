/**
 * @jest-environment node
 *
 * Respaldo con un archivo real y una base SQLite real (node:sqlite): se siembra la clínica demo, se exporta,
 * se escribe el JSON en disco, se lee de nuevo y se restaura en una base limpia. Debe quedar idéntica.
 */
/// <reference types="node" />
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { SQLiteDatabase } from 'expo-sqlite';

import { leerRespaldo, nombreArchivoRespaldo, TODAS_LAS_TABLAS } from '../../lib/respaldo';
import { sembrarDatosDemo, sembrarReclamosDemo } from '../demo';
import { migrarBaseDeDatos } from '../index';
import { exportarBase, restaurarBase } from '../respaldo';

// La base de cuentas (expo-sqlite nativo) no hace falta aquí.
jest.mock('../cuentas', () => ({ idsCuentasDemo: async () => ({ tutor: null, recepcion: null }) }));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (ruta: string) => NodeDb };
type NodeDb = {
  exec(sql: string): void;
  prepare(sql: string): { all(...p: unknown[]): unknown[]; get(...p: unknown[]): unknown; run(...p: unknown[]): { lastInsertRowid: number | bigint; changes: number | bigint } };
  close(): void;
};

/** La misma interfaz que usa la app (expo-sqlite), sobre SQLite de Node. */
function base(ruta: string): SQLiteDatabase {
  const d = new DatabaseSync(ruta);
  const params = (p: unknown[]) => (p.length === 1 && Array.isArray(p[0]) ? p[0] : p).map((v) => (v === undefined ? null : v));
  const db = {
    databasePath: ruta,
    execAsync: async (sql: string) => d.exec(sql),
    getAllAsync: async (sql: string, ...p: unknown[]) => d.prepare(sql).all(...params(p)).map((f) => ({ ...(f as object) })),
    getFirstAsync: async (sql: string, ...p: unknown[]) => {
      const f = d.prepare(sql).get(...params(p));
      return f ? { ...(f as object) } : null;
    },
    runAsync: async (sql: string, ...p: unknown[]) => {
      const r = d.prepare(sql).run(...params(p));
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    withTransactionAsync: async (f: () => Promise<void>) => {
      d.exec('BEGIN');
      try {
        await f();
        d.exec('COMMIT');
      } catch (e) {
        d.exec('ROLLBACK');
        throw e;
      }
    },
    closeAsync: async () => d.close(),
  };
  return db as unknown as SQLiteDatabase;
}

describe('respaldo con archivo real', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'vetcarnet-'));
  afterAll(() => rmSync(carpeta, { recursive: true, force: true }));

  it('exporta a un archivo, lo lee y lo restaura en una base limpia sin perder nada', async () => {
    const origen = base(join(carpeta, 'origen.db'));
    await migrarBaseDeDatos(origen);
    await sembrarDatosDemo(origen);
    await sembrarReclamosDemo(origen, { tutor: 3, recepcion: 2 });
    const exportado = await exportarBase(origen);

    const archivo = join(carpeta, nombreArchivoRespaldo());
    writeFileSync(archivo, JSON.stringify(exportado), 'utf8');
    const leido = leerRespaldo(readFileSync(archivo, 'utf8'));
    if ('error' in leido) throw new Error(leido.error);

    const destino = base(join(carpeta, 'destino.db'));
    await migrarBaseDeDatos(destino);
    await restaurarBase(destino, leido.respaldo);
    const restaurado = await exportarBase(destino);

    for (const t of TODAS_LAS_TABLAS) expect(restaurado.tablas[t]).toEqual(exportado.tablas[t]);
    expect(restaurado.tablas.mascotas).toHaveLength(13);
    expect(restaurado.tablas.reclamos).toHaveLength(4);
    // Las claves foráneas siguen sanas: cada dosis apunta a una mascota que existe.
    expect(await destino.getAllAsync('PRAGMA foreign_key_check')).toEqual([]);
    await origen.closeAsync();
    await destino.closeAsync();
  });

  it('un archivo dañado no toca los datos actuales', async () => {
    const db = base(join(carpeta, 'intacta.db'));
    await migrarBaseDeDatos(db);
    await sembrarDatosDemo(db);
    const archivo = join(carpeta, 'danado.json');
    writeFileSync(archivo, '{"app":"VetCarnet","version":2,"tablas":{"mascotas":[]}}', 'utf8');
    const leido = leerRespaldo(readFileSync(archivo, 'utf8'));
    expect('error' in leido).toBe(true);
    expect(await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM mascotas')).toEqual({ n: 13 });
    await db.closeAsync();
  });

  it('si la restauración falla a mitad de camino, vuelve todo atrás', async () => {
    const db = base(join(carpeta, 'mitad.db'));
    await migrarBaseDeDatos(db);
    await sembrarDatosDemo(db);
    const r = await exportarBase(db);
    // Una dosis que apunta a una mascota inexistente rompe la clave foránea dentro de la transacción.
    const roto = { ...r, tablas: { ...r.tablas, vacunas: [...r.tablas.vacunas, { ...r.tablas.vacunas[0], id: 9999, mascota_id: 424242 }] } };
    await expect(restaurarBase(db, roto)).rejects.toThrow();
    expect(await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM vacunas')).toEqual({ n: r.tablas.vacunas.length });
    await db.closeAsync();
  });
});
