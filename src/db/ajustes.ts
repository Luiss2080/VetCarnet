import type { SQLiteDatabase } from 'expo-sqlite';

import { PLANTILLA_BASE } from '../lib/mensajes';

export async function obtenerAjuste(db: SQLiteDatabase, clave: string): Promise<string | null> {
  const f = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', clave);
  return f?.valor ?? null;
}

export async function guardarAjuste(db: SQLiteDatabase, clave: string, valor: string): Promise<void> {
  await db.runAsync('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', clave, valor);
}

export type DatosClinica = { nombre: string; telefono: string; direccion: string; plantilla: string; avisos: boolean };

export async function datosClinica(db: SQLiteDatabase, nombrePorDefecto = 'Mi veterinaria'): Promise<DatosClinica> {
  const filas = await db.getAllAsync<{ clave: string; valor: string }>("SELECT clave, valor FROM ajustes WHERE clave LIKE 'clinica_%'");
  const m = Object.fromEntries(filas.map((f) => [f.clave, f.valor]));
  return {
    nombre: m.clinica_nombre || nombrePorDefecto,
    telefono: m.clinica_telefono ?? '',
    direccion: m.clinica_direccion ?? '',
    plantilla: m.clinica_plantilla || PLANTILLA_BASE,
    avisos: m.clinica_avisos !== '0',
  };
}

export async function guardarDatosClinica(db: SQLiteDatabase, d: DatosClinica): Promise<void> {
  await db.withTransactionAsync(async () => {
    await guardarAjuste(db, 'clinica_nombre', d.nombre.trim());
    await guardarAjuste(db, 'clinica_telefono', d.telefono.trim());
    await guardarAjuste(db, 'clinica_direccion', d.direccion.trim());
    await guardarAjuste(db, 'clinica_plantilla', d.plantilla.trim());
    await guardarAjuste(db, 'clinica_avisos', d.avisos ? '1' : '0');
  });
}
