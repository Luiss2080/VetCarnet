import { DUENO_DEMO_TUTOR, MASCOTAS_DEMO, RECLAMOS_DEMO, RESERVAS_DEMO, TUTORES_DEMO, sembrarReclamosDemo } from '../demo';
import { validarReclamo } from '../../lib/reclamos';

describe('datos de demostración', () => {
  it('traen reclamos en los tres estados, válidos y con respuesta cuando ya se atendieron', () => {
    expect(new Set(RECLAMOS_DEMO.map((r) => r.estado))).toEqual(new Set(['abierto', 'revision', 'resuelto']));
    for (const r of RECLAMOS_DEMO) {
      expect(validarReclamo(r)).toEqual({});
      if (r.estado !== 'abierto') expect(r.respuesta).toBeTruthy();
      expect(r.dias).toBeLessThan(0);
    }
  });

  it('el tutor demo es el primero y tiene mascotas y turnos', () => {
    expect(DUENO_DEMO_TUTOR).toBe(1);
    expect(TUTORES_DEMO[0].nombre).toBe('Carlos Ríos');
    expect(MASCOTAS_DEMO.filter((m) => m.tutor === 0).length).toBe(2);
    expect(RESERVAS_DEMO.some((r) => r.mascota === 0 || r.mascota === 1)).toBe(true);
  });

  it('sin las cuentas demo no siembra reclamos', async () => {
    const db = { getFirstAsync: jest.fn(), withTransactionAsync: jest.fn() };
    await sembrarReclamosDemo(db as never, { tutor: null, recepcion: 2 });
    expect(db.getFirstAsync).not.toHaveBeenCalled();
  });

  it('siembra cada reclamo con su autor y solo una vez', async () => {
    const filas: unknown[][] = [];
    let marca = false;
    const db = {
      getFirstAsync: jest.fn(async () => (marca ? { valor: 'x' } : null)),
      withTransactionAsync: jest.fn(async (f: () => Promise<void>) => f()),
      runAsync: jest.fn(async (sql: string, ...p: unknown[]) => {
        if (sql.startsWith('INSERT INTO reclamos')) filas.push(p);
        else marca = true;
      }),
    };
    await sembrarReclamosDemo(db as never, { tutor: 3, recepcion: 2 });
    await sembrarReclamosDemo(db as never, { tutor: 3, recepcion: 2 });
    expect(filas).toHaveLength(RECLAMOS_DEMO.length);
    expect(filas.filter((f) => f[0] === 3).every((f) => f[1] === 'Carlos Ríos' && f[2] === DUENO_DEMO_TUTOR)).toBe(true);
    expect(filas.filter((f) => f[0] === 2).every((f) => f[2] === null)).toBe(true);
  });
});
