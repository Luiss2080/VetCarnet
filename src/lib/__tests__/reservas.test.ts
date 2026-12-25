import { accionesPosibles, fechaVigente, MENSAJE_RP04, siguienteEstado, validarFechaReserva } from '../reservas';

describe('RP-04 una fecha pasada no se puede pedir', () => {
  it('rechaza fechas pasadas, inválidas o muy lejanas', () => {
    expect(validarFechaReserva('2026-03-09', '2026-03-10')).toBe(MENSAJE_RP04);
    expect(validarFechaReserva('', '2026-03-10')).toBe('Completa este campo');
    expect(validarFechaReserva('2026-02-31', '2026-03-10')).toBeDefined();
    expect(validarFechaReserva('2026-12-31', '2026-03-10')).toContain('90 días');
  });
  it('acepta hoy y los próximos días', () => {
    expect(validarFechaReserva('2026-03-10', '2026-03-10')).toBeUndefined();
    expect(validarFechaReserva('2026-04-10', '2026-03-10')).toBeUndefined();
  });
});

describe('estados del turno', () => {
  it('la clínica confirma, propone o rechaza un pedido', () => {
    expect(siguienteEstado('pendiente', 'confirmar')).toBe('confirmada');
    expect(siguienteEstado('pendiente', 'proponer')).toBe('propuesta');
    expect(siguienteEstado('propuesta', 'aceptarPropuesta')).toBe('confirmada');
    expect(siguienteEstado('rechazada', 'confirmar')).toBeNull();
  });
  it('cada parte ve solo sus acciones', () => {
    expect(accionesPosibles('pendiente', true)).toEqual(['confirmar', 'proponer', 'rechazar', 'cancelar']);
    expect(accionesPosibles('pendiente', false)).toEqual(['cancelar']);
    expect(accionesPosibles('propuesta', false)).toEqual(['aceptarPropuesta', 'cancelar']);
    expect(accionesPosibles('atendida', true)).toEqual([]);
  });
  it('la fecha vigente es la propuesta mientras se espera respuesta', () => {
    expect(fechaVigente({ fecha: '2026-03-11', fecha_propuesta: '2026-03-13', estado: 'propuesta' })).toBe('2026-03-13');
    expect(fechaVigente({ fecha: '2026-03-11', fecha_propuesta: null, estado: 'confirmada' })).toBe('2026-03-11');
  });
});
