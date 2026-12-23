import { agruparRecordatorios, dosisQueSeCumplen, estadoCarnet, estadoDosis, normalizarNombre, pendientes, sugerirProxima, validarProxima } from '../carnet';

const hoy = '2026-03-10';
const d = (id: number, nombre: string, fecha: string, proxima: string | null, cumplida = 0) => ({ id, nombre, tipo: 'vacuna', fecha, proxima, cumplida });

describe('estado de las dosis', () => {
  it('clasifica la próxima dosis', () => {
    expect(estadoDosis({ proxima: '2026-03-01', cumplida: 0 }, hoy)).toBe('vencida');
    expect(estadoDosis({ proxima: hoy, cumplida: 0 }, hoy)).toBe('hoy');
    expect(estadoDosis({ proxima: '2026-03-15', cumplida: 0 }, hoy)).toBe('pronto');
    expect(estadoDosis({ proxima: '2026-06-01', cumplida: 0 }, hoy)).toBe('al-dia');
    expect(estadoDosis({ proxima: null, cumplida: 0 }, hoy)).toBe('sin-proxima');
    expect(estadoDosis({ proxima: '2026-03-01', cumplida: 1 }, hoy)).toBe('cumplida');
  });
  it('el carnet toma el peor estado', () => {
    expect(estadoCarnet([], hoy)).toBe('sin-dosis');
    expect(estadoCarnet([{ proxima: '2026-06-01', cumplida: 0 }, { proxima: '2026-03-01', cumplida: 0 }], hoy)).toBe('vencida');
    expect(estadoCarnet([{ proxima: '2026-06-01', cumplida: 0 }, { proxima: '2026-03-12', cumplida: 0 }], hoy)).toBe('pronto');
    expect(estadoCarnet([{ proxima: '2026-03-01', cumplida: 1 }], hoy)).toBe('al-dia');
  });
});

describe('HU-02 sugerencia de la próxima dosis', () => {
  const esquemas = [{ especie: 'perro', vacuna: 'Antirrábica', tipo: 'vacuna', intervalo_dias: 365 }];
  it('usa el esquema de la especie aunque el nombre tenga otras tildes o mayúsculas', () => {
    expect(sugerirProxima('2026-03-10', 'perro', 'ANTIRRABICA ', 'vacuna', esquemas)).toEqual({ fecha: '2027-03-10', intervalo: 365, origen: 'esquema' });
  });
  it('sin esquema usa el intervalo típico del tipo', () => {
    expect(sugerirProxima('2026-03-10', 'gato', 'Antirrábica', 'externa', esquemas)).toEqual({ fecha: '2026-04-09', intervalo: 30, origen: 'tipo' });
    expect(sugerirProxima('2026-03-10', 'gato', 'Curación', 'otro', esquemas)).toBeNull();
  });
  it('RP-02: la fecha elegida a mano vale si es posterior a la aplicación', () => {
    expect(validarProxima('2026-03-10', '2026-03-20')).toBeUndefined();
    expect(validarProxima('2026-03-10', '2026-03-10')).toBeDefined();
    expect(validarProxima('2026-03-10', null)).toBeUndefined();
  });
});

describe('RP-03 aplicar la dosis cancela el aviso', () => {
  it('marca como cumplidas las aplicaciones anteriores del mismo producto', () => {
    const anteriores = [d(1, 'Antirrábica', '2025-03-01', '2026-03-01'), d(2, 'Séxtuple', '2025-03-01', '2026-03-01'), d(3, 'antirrabica', '2024-03-01', '2025-03-01', 1)];
    expect(dosisQueSeCumplen(anteriores, { id: 9, nombre: 'Antirrábica', fecha: hoy })).toEqual([1]);
  });
  it('no toca una aplicación posterior (si se carga una vieja)', () => {
    expect(dosisQueSeCumplen([d(1, 'Antirrábica', '2026-05-01', '2027-05-01')], { nombre: 'Antirrábica', fecha: hoy })).toEqual([]);
  });
  it('normaliza nombres', () => expect(normalizarNombre('  Séxtuple   Canina ')).toBe('sextuple canina'));
});

describe('recordatorios', () => {
  it('ordena y agrupa vencidas, de hoy y próximas dentro del rango', () => {
    const lista = [d(1, 'A', '2025-01-01', '2026-03-20'), d(2, 'B', '2025-01-01', '2026-03-01'), d(3, 'C', '2025-01-01', hoy), d(4, 'D', '2025-01-01', '2026-06-01'), d(5, 'E', '2025-01-01', '2026-03-02', 1)];
    expect(pendientes(lista).map((x) => x.id)).toEqual([2, 3, 1, 4]);
    const g = agruparRecordatorios(lista, hoy, 14);
    expect(g.vencidas.map((x) => x.id)).toEqual([2]);
    expect(g.hoy.map((x) => x.id)).toEqual([3]);
    expect(g.proximas.map((x) => x.id)).toEqual([1]);
  });
});
