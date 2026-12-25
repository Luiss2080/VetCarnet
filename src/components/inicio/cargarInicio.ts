import type { SQLiteDatabase } from 'expo-sqlite';

import { datosClinica } from '../../db/ajustes';
import { contarNoLeidos, destinatarios, sincronizarAvisos } from '../../db/avisos';
import { idsFavoritos } from '../../db/favoritos';
import { dosisPendientes, ultimasAplicaciones } from '../../db/dosis';
import { listarMascotas } from '../../db/mascotas';
import { contarPendientes, turnosEntre } from '../../db/reservas';
import { preferenciasActuales } from '../../lib/preferencias';
import { sumarDias } from '../../lib/fechas';
import type { Sesion } from '../../lib/sesion';

/** Junta todo lo que muestra la pantalla de inicio en una sola carga. */
export async function cargarInicio(db: SQLiteDatabase, filtro: number | null, hoy: string, sesion: Sesion | null) {
  const para = sesion ? destinatarios(sesion) : [];
  if (preferenciasActuales().avisosApp) await sincronizarAvisos(db, hoy).catch(() => undefined);
  const [clinica, mascotas, pendientes, ultimas, turnosHoy, porResponder, proximosTurnos, noLeidos, favoritas] = await Promise.all([
    datosClinica(db),
    listarMascotas(db, filtro),
    dosisPendientes(db, { hasta: sumarDias(hoy, 7), duenoId: filtro }),
    ultimasAplicaciones(db, 4, filtro),
    turnosEntre(db, hoy, hoy, filtro),
    contarPendientes(db, filtro),
    turnosEntre(db, hoy, sumarDias(hoy, 30), filtro),
    para.length ? contarNoLeidos(db, para) : Promise.resolve(0),
    sesion ? idsFavoritos(db, sesion.cuentaId) : Promise.resolve(new Set<number>()),
  ]);
  return { clinica, mascotas, pendientes, ultimas, turnosHoy, porResponder, proximosTurnos, noLeidos, favoritas: mascotas.filter((m) => favoritas.has(m.id)) };
}

export type DatosInicio = Awaited<ReturnType<typeof cargarInicio>>;
