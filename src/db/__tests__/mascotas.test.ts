import { borrarTutor } from '../mascotas';

describe('borrar un tutor', () => {
  it('borra también sus reclamos y sus avisos, en una sola transacción', async () => {
    const sql: [string, unknown[]][] = [];
    const db = {
      withTransactionAsync: jest.fn(async (f: () => Promise<void>) => f()),
      runAsync: jest.fn(async (q: string, ...p: unknown[]) => {
        sql.push([q, p]);
      }),
    };
    await borrarTutor(db as never, 7);
    expect(db.withTransactionAsync).toHaveBeenCalledTimes(1);
    expect(sql).toEqual([
      ['DELETE FROM reclamos WHERE dueno_id = ?', [7]],
      ['DELETE FROM avisos WHERE para = ?', ['tutor:7']],
      ['DELETE FROM duenos WHERE id = ?', [7]],
    ]);
  });
});
