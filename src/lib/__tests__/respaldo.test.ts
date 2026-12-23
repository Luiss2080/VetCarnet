import { armarRespaldo, leerRespaldo, nombreArchivoRespaldo, resumenRespaldo, TABLAS_RESPALDO } from '../respaldo';

const vacio = Object.fromEntries(TABLAS_RESPALDO.map((t) => [t, []])) as never;

describe('respaldo', () => {
  it('lee de vuelta lo que exporta', () => {
    const r = armarRespaldo({ ...(vacio as object), mascotas: [{ id: 1, nombre: 'Toby' }] } as never, new Date(2026, 2, 10));
    const leido = leerRespaldo(JSON.stringify(r));
    expect('respaldo' in leido && resumenRespaldo(leido.respaldo)).toBe('1 mascotas, 0 tutores, 0 dosis, 0 visitas y 0 turnos');
  });
  it('explica por qué un archivo no sirve', () => {
    expect(leerRespaldo('no es json')).toEqual({ error: expect.stringContaining('JSON') });
    expect(leerRespaldo('{"app":"Otra"}')).toEqual({ error: 'El archivo no es un respaldo de VetCarnet.' });
    expect(leerRespaldo(JSON.stringify({ app: 'VetCarnet', version: 1, tablas: {} }))).toEqual({ error: expect.stringContaining('duenos') });
  });
  it('nombra el archivo con la fecha', () => expect(nombreArchivoRespaldo(new Date(2026, 0, 5))).toBe('vetcarnet-respaldo-2026-01-05.json'));
});
