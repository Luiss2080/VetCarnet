/** Panel semanal de la clínica (HU-05): turnos y dosis por día. */
import { diasDeSemana, hoyISO } from './fechas';

export type DiaPanel = { fecha: string; turnos: number; dosis: number; vencidas: number };

/** Cuenta turnos abiertos y dosis pendientes de cada día de la semana. */
export function armarSemana(
  lunes: string,
  turnos: { fecha: string }[],
  dosis: { proxima: string }[],
  hoy: string = hoyISO(),
): DiaPanel[] {
  return diasDeSemana(lunes).map((fecha) => {
    const delDia = dosis.filter((d) => d.proxima === fecha).length;
    return {
      fecha,
      turnos: turnos.filter((t) => t.fecha === fecha).length,
      dosis: delDia,
      vencidas: fecha < hoy ? delDia : 0,
    };
  });
}

export function totalesSemana(dias: DiaPanel[]) {
  return dias.reduce(
    (t, d) => ({ turnos: t.turnos + d.turnos, dosis: t.dosis + d.dosis, pico: Math.max(t.pico, d.turnos + d.dosis) }),
    { turnos: 0, dosis: 0, pico: 0 },
  );
}
