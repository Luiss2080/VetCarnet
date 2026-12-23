import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { aFecha, hoyISO, sumarDias } from './fechas';

/** Avisos locales de próximas dosis (HU-03). En el navegador no hay avisos: todo sigue en «Recordatorios». */
const HAY_AVISOS = Platform.OS !== 'web';
const CANAL = 'dosis';

if (HAY_AVISOS) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export type EstadoPermiso = 'concedido' | 'denegado' | 'pendiente' | 'no-disponible';

export async function estadoPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return 'concedido';
    return p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

export async function pedirPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Próximas dosis',
        // eslint-disable-next-line import/namespace -- el enum sí se exporta (export *), el linter no lo resuelve
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const p = await Notifications.requestPermissionsAsync();
    return p.granted ? 'concedido' : p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

/** RP-03: aplicar la dosis cancela el aviso. */
export async function cancelarAviso(avisoId: string): Promise<void> {
  if (!HAY_AVISOS) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(avisoId);
  } catch {
    // el aviso ya no existía
  }
}

/** Días antes de la próxima dosis en que llega el aviso (a las 9:00). */
export const DIAS_ANTES_AVISO = 1;

/**
 * Cancela y vuelve a programar los avisos de las dosis pendientes de los próximos 60 días.
 * Se llama al entrar y después de cada cambio. Sin permiso o con avisos apagados solo cancela.
 */
export async function reprogramarAvisos(db: SQLiteDatabase, activos = true): Promise<number> {
  if (!HAY_AVISOS) return 0;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await db.runAsync('UPDATE vacunas SET aviso_id = NULL WHERE aviso_id IS NOT NULL');
    if (!activos || (await estadoPermiso()) !== 'concedido') return 0;
    const hoy = hoyISO();
    const filas = await db.getAllAsync<{ id: number; nombre: string; proxima: string; mascota: string }>(
      `SELECT v.id, v.nombre, v.proxima, m.nombre AS mascota FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id
       WHERE v.cumplida = 0 AND v.proxima IS NOT NULL AND v.proxima > ? AND v.proxima <= ?`,
      hoy, sumarDias(hoy, 60),
    );
    let total = 0;
    for (const f of filas) {
      const dia = aFecha(sumarDias(f.proxima, -DIAS_ANTES_AVISO));
      dia.setHours(9, 0, 0, 0);
      if (dia.getTime() <= Date.now()) continue;
      const id = await Notifications.scheduleNotificationAsync({
        content: { title: `Mañana le toca a ${f.mascota}`, body: `${f.nombre}: escribe al tutor para reservar el turno.`, data: { dosis: f.id } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: dia, channelId: CANAL },
      });
      await db.runAsync('UPDATE vacunas SET aviso_id = ? WHERE id = ?', id, f.id);
      total++;
    }
    return total;
  } catch {
    return 0; // los avisos nunca deben romper la app (p. ej. Expo Go sin soporte)
  }
}
