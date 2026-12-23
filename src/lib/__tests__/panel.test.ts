import { armarSemana, totalesSemana } from '../panel';

describe('HU-05 panel semanal', () => {
  it('cuenta turnos y dosis por día y marca las vencidas', () => {
    const dias = armarSemana('2026-03-09', [{ fecha: '2026-03-10' }, { fecha: '2026-03-10' }, { fecha: '2026-03-20' }], [{ proxima: '2026-03-09' }, { proxima: '2026-03-12' }], '2026-03-11');
    expect(dias).toHaveLength(7);
    expect(dias[0]).toEqual({ fecha: '2026-03-09', turnos: 0, dosis: 1, vencidas: 1 });
    expect(dias[1].turnos).toBe(2);
    expect(dias[3]).toEqual({ fecha: '2026-03-12', turnos: 0, dosis: 1, vencidas: 0 });
    expect(totalesSemana(dias)).toEqual({ turnos: 2, dosis: 2, pico: 2 });
  });
});
