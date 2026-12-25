import { avisosDeDosis, avisosDeReclamos, avisosDeTurnos, paraTutor } from '../avisos';
import { aplicacionesPorMes, cumplimiento, turnosPorEstado, vacunacionPorEspecie } from '../estadisticas';
import { agruparPorFecha, filtrarHistorial, type EventoHistorial } from '../historial';
import { escalaDe, leerPreferencias, PREFERENCIAS_BASE } from '../preferencias';
import { pasoReclamo, validarReclamo, validarRespuesta } from '../reclamos';

describe('avisos dentro de la app', () => {
  const hoy = '2026-03-10';
  it('una dosis vencida avisa a la clínica y al tutor, con clave única', () => {
    const a = avisosDeDosis([{ id: 7, mascota_id: 3, mascota: 'Toby', nombre: 'Antirrábica', proxima: '2026-03-01', dueno_id: 4 }], hoy);
    expect(a.map((x) => x.para)).toEqual(['personal', paraTutor(4)]);
    expect(new Set(a.map((x) => x.clave)).size).toBe(2);
    expect(a[0].titulo).toBe('Dosis vencida: Toby');
  });
  it('el turno pedido avisa a la clínica y la respuesta al tutor', () => {
    const base = { id: 1, mascota: 'Luna', tutor: 'Ana', fecha: '2026-03-12', fecha_propuesta: null, actualizada: 'x', dueno_id: 2 };
    expect(avisosDeTurnos([{ ...base, estado: 'pendiente' }])[0].para).toBe('personal');
    expect(avisosDeTurnos([{ ...base, estado: 'confirmada' }])[0].para).toBe('tutor:2');
    expect(avisosDeTurnos([{ ...base, estado: 'atendida' }])).toEqual([]);
  });
  it('el reclamo respondido avisa a la cuenta que lo hizo', () => {
    expect(avisosDeReclamos([{ id: 1, asunto: 'Demora', estado: 'resuelto', actualizado: 'x', dueno_id: null, cuenta_id: 9 }])[0].para).toBe('cuenta:9');
  });
});

describe('estadísticas', () => {
  it('vacunación por especie cuenta las que están al día', () => {
    const r = vacunacionPorEspecie(
      [
        { especie: 'perro', proxima: '2026-04-01', dosis: 2 },
        { especie: 'perro', proxima: '2026-01-01', dosis: 1 },
        { especie: 'gato', proxima: null, dosis: 0 },
      ],
      '2026-03-10',
    );
    expect(r[0]).toMatchObject({ especie: 'perro', total: 2, alDia: 1 });
    expect(r[1]).toMatchObject({ especie: 'gato', total: 1, alDia: 0 });
  });
  it('turnos por estado omite los vacíos', () => {
    expect(turnosPorEstado([{ estado: 'pendiente' }, { estado: 'pendiente' }, { estado: 'atendida' }]).map((s) => s.valor)).toEqual([2, 1]);
  });
  it('cumplimiento es 100 sin dosis programadas', () => {
    expect(cumplimiento([], '2026-03-10').porcentaje).toBe(100);
    expect(cumplimiento([{ proxima: '2026-01-01', cumplida: 0 }, { proxima: '2026-01-01', cumplida: 1 }], '2026-03-10').porcentaje).toBe(50);
  });
  it('aplicaciones por mes cubre los últimos seis meses', () => {
    const s = aplicacionesPorMes(['2026-03-02', '2026-03-05', '2025-12-24'], '2026-03-10');
    expect(s).toHaveLength(6);
    expect(s[5]).toMatchObject({ clave: '2026-03', valor: 2 });
    expect(s[2]).toMatchObject({ clave: '2025-12', valor: 1 });
  });
});

describe('historial', () => {
  const e = (id: string, tipo: EventoHistorial['tipo'], fecha: string, titulo: string): EventoHistorial => ({ id, tipo, fecha, titulo, detalle: '', mascota: 'Toby', mascotaId: 1, ruta: '/' });
  const lista = [e('a', 'vacuna', '2026-03-01', 'Antirrábica'), e('b', 'interna', '2026-03-05', 'Comprimido'), e('c', 'visita', '2026-03-05', 'Control')];
  it('filtra por tipo y busca sin tildes', () => {
    expect(filtrarHistorial(lista, 'desparasitacion', '').map((x) => x.id)).toEqual(['b']);
    expect(filtrarHistorial(lista, 'todo', 'antirrabica').map((x) => x.id)).toEqual(['a']);
  });
  it('agrupa por día', () => {
    const g = agruparPorFecha(filtrarHistorial(lista, 'todo', ''), '2026-03-05', '2026-03-04');
    expect(g.map((x) => [x.titulo, x.items.length])).toEqual([['Hoy', 2], [expect.any(String), 1]]);
  });
});

describe('reclamos', () => {
  it('valida asunto y detalle', () => {
    expect(validarReclamo({ categoria: 'turnos', asunto: 'ab', detalle: 'corto' })).toEqual({ asunto: expect.any(String), detalle: expect.any(String) });
    expect(validarReclamo({ categoria: 'turnos', asunto: 'Demora', detalle: 'Esperé mucho tiempo.' })).toEqual({});
  });
  it('sigue el paso del estado', () => expect(pasoReclamo('revision')).toBe(1));
  it('no se da por resuelto sin explicar qué se hizo', () => {
    expect(validarRespuesta('resuelto', '  ')).toBeDefined();
    expect(validarRespuesta('resuelto', 'Se reprogramó el turno.')).toBeUndefined();
    expect(validarRespuesta('revision', '')).toBeUndefined();
  });
});

describe('preferencias', () => {
  it('descarta valores desconocidos y JSON roto', () => {
    expect(leerPreferencias('{roto')).toEqual(PREFERENCIAS_BASE);
    expect(leerPreferencias(JSON.stringify({ diasRecordatorio: 99, textoGrande: true }))).toMatchObject({ diasRecordatorio: 7, texto: 'grande', avisosApp: true });
    expect(leerPreferencias(JSON.stringify({ texto: 'muy-grande', tema: 'oscuro' }))).toMatchObject({ texto: 'muy-grande', tema: 'oscuro' });
    expect(leerPreferencias(JSON.stringify({ texto: 'enorme', tema: 'violeta' }))).toMatchObject({ texto: 'normal', tema: 'claro' });
  });
});

describe('tamaño del texto', () => {
  it('cada tamaño escala más que el anterior', () => {
    expect(escalaDe('normal')).toBe(1);
    expect(escalaDe('grande')).toBeGreaterThan(1);
    expect(escalaDe('muy-grande')).toBeGreaterThan(escalaDe('grande'));
  });
});
