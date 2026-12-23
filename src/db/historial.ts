import type { SQLiteDatabase } from 'expo-sqlite';

import { textoTipo } from '../lib/catalogo';
import type { EventoHistorial } from '../lib/historial';

/** Dosis aplicadas y visitas en una sola lista. `mascotaId` o `duenoId` la limitan. */
export async function eventosHistorial(db: SQLiteDatabase, f: { mascotaId?: number | null; duenoId?: number | null }): Promise<EventoHistorial[]> {
  const m = f.mascotaId ?? null;
  const d = f.duenoId ?? null;
  const [dosis, visitas] = await Promise.all([
    db.getAllAsync<{ id: number; tipo: string; fecha: string; nombre: string; lote: string | null; mascota: string; mascota_id: number }>(
      `SELECT v.id, v.tipo, v.fecha, v.nombre, v.lote, m.nombre AS mascota, v.mascota_id
       FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id
       WHERE (? IS NULL OR v.mascota_id = ?) AND (? IS NULL OR m.dueno_id = ?)`,
      m, m, d, d,
    ),
    db.getAllAsync<{ id: number; fecha: string; motivo: string; diagnostico: string | null; costo: number; mascota: string; mascota_id: number }>(
      `SELECT c.id, c.fecha, c.motivo, c.diagnostico, c.costo, m.nombre AS mascota, c.mascota_id
       FROM consultas c JOIN mascotas m ON m.id = c.mascota_id
       WHERE (? IS NULL OR c.mascota_id = ?) AND (? IS NULL OR m.dueno_id = ?)`,
      m, m, d, d,
    ),
  ]);
  return [
    ...dosis.map<EventoHistorial>((x) => ({
      id: `d${x.id}`,
      tipo: (['vacuna', 'interna', 'externa'].includes(x.tipo) ? x.tipo : 'otro') as EventoHistorial['tipo'],
      fecha: x.fecha,
      titulo: x.nombre,
      detalle: [textoTipo(x.tipo), x.lote ? `Lote ${x.lote}` : null].filter(Boolean).join(' · '),
      mascota: x.mascota,
      mascotaId: x.mascota_id,
      ruta: `/dosis/${x.id}`,
    })),
    ...visitas.map<EventoHistorial>((x) => ({
      id: `v${x.id}`,
      tipo: 'visita',
      fecha: x.fecha,
      titulo: x.motivo,
      detalle: x.diagnostico ?? 'Visita',
      mascota: x.mascota,
      mascotaId: x.mascota_id,
      ruta: `/visita-form?id=${x.id}&mascota=${x.mascota_id}`,
      monto: x.costo,
    })),
  ];
}
