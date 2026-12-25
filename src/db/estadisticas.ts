import type { SQLiteDatabase } from 'expo-sqlite';

import type { EstadoReserva } from '../lib/reservas';

/** Datos crudos para la pantalla de estadísticas; `duenoId` limita a las mascotas de un tutor. */
export async function datosEstadisticas(db: SQLiteDatabase, duenoId: number | null) {
  const [mascotas, dosis, turnos, visitas] = await Promise.all([
    db.getAllAsync<{ especie: string; proxima: string | null; dosis: number }>(
      `SELECT m.especie,
         (SELECT MIN(v.proxima) FROM vacunas v WHERE v.mascota_id = m.id AND v.cumplida = 0 AND v.proxima IS NOT NULL) AS proxima,
         (SELECT COUNT(*) FROM vacunas v WHERE v.mascota_id = m.id) AS dosis
       FROM mascotas m WHERE (? IS NULL OR m.dueno_id = ?)`,
      duenoId, duenoId,
    ),
    db.getAllAsync<{ fecha: string; proxima: string | null; cumplida: number; tipo: string }>(
      'SELECT v.fecha, v.proxima, v.cumplida, v.tipo FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id WHERE (? IS NULL OR m.dueno_id = ?)',
      duenoId, duenoId,
    ),
    db.getAllAsync<{ estado: EstadoReserva }>('SELECT r.estado FROM reservas r JOIN mascotas m ON m.id = r.mascota_id WHERE (? IS NULL OR m.dueno_id = ?)', duenoId, duenoId),
    db.getFirstAsync<{ n: number; total: number }>(
      'SELECT COUNT(*) AS n, COALESCE(SUM(c.costo), 0) AS total FROM consultas c JOIN mascotas m ON m.id = c.mascota_id WHERE (? IS NULL OR m.dueno_id = ?)',
      duenoId, duenoId,
    ),
  ]);
  return { mascotas, dosis, turnos, visitas: visitas ?? { n: 0, total: 0 } };
}
