import { leerNumero, validarClinica, validarDosis, validarEsquema, validarMascota, validarTutor, validarVisita } from '../validacion';

const hoy = '2026-03-10';
const mascota = { tutorId: '1', tutorNombre: '', tutorTelefono: '', nombre: 'Toby', especie: 'perro', raza: '', sexo: 'macho', nacimiento: '', peso: '', color: '', notas: '' };

describe('validaciones', () => {
  it('lee números con coma o punto', () => {
    expect(leerNumero('12,5')).toBe(12.5);
    expect(leerNumero('')).toBeNull();
    expect(leerNumero('abc')).toBeNaN();
  });
  it('tutor: nombre obligatorio y teléfono válido', () => {
    expect(validarTutor({ nombre: '', telefono: '12', direccion: '' })).toEqual({ nombre: 'Completa este campo', telefono: expect.any(String) });
    expect(validarTutor({ nombre: 'Ana', telefono: '70012345', direccion: '' })).toEqual({});
  });
  it('mascota: pide tutor nuevo si no se eligió uno, especie y peso válido', () => {
    expect(validarMascota(mascota, hoy)).toEqual({});
    const e = validarMascota({ ...mascota, tutorId: '', especie: '', peso: '0', nacimiento: '2027-01-01' }, hoy);
    expect(Object.keys(e).sort()).toEqual(['especie', 'nacimiento', 'peso', 'tutorNombre']);
  });
  it('dosis: fecha no futura y próxima posterior', () => {
    const ok = { mascotaId: '1', tipo: 'vacuna', nombre: 'Antirrábica', lote: 'L1', fecha: hoy, proxima: '2027-03-10', peso: '', nota: '' };
    expect(validarDosis(ok, hoy)).toEqual({});
    expect(validarDosis({ ...ok, fecha: '2026-03-11' }, hoy).fecha).toBe('No puede ser una fecha futura');
    expect(validarDosis({ ...ok, proxima: '2026-03-01' }, hoy).proxima).toBeDefined();
    expect(validarDosis({ ...ok, mascotaId: '', nombre: '' }, hoy)).toEqual({ mascotaId: 'Elige la mascota', nombre: 'Completa este campo' });
  });
  it('visita: costo obligatorio mayor o igual a cero', () => {
    const ok = { fecha: hoy, motivo: 'Control', diagnostico: '', tratamiento: '', costo: '0', peso: '' };
    expect(validarVisita(ok, hoy)).toEqual({});
    expect(validarVisita({ ...ok, costo: '' }, hoy).costo).toBe('Completa este campo');
  });
  it('esquema: días enteros', () => {
    expect(validarEsquema({ especie: 'perro', vacuna: 'X', tipo: 'vacuna', intervalo: '365' })).toEqual({});
    expect(validarEsquema({ especie: 'perro', vacuna: 'X', tipo: 'vacuna', intervalo: '1,5' }).intervalo).toBeDefined();
  });
  it('clínica: la plantilla nombra a la mascota', () => {
    expect(validarClinica({ nombre: 'Huellitas', telefono: '', direccion: '', plantilla: 'Hola' }).plantilla).toContain('{mascota}');
  });
});
