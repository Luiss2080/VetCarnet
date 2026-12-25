import { armarMensaje, enlaceWhatsApp, PLANTILLA_BASE, telefonoWhatsApp } from '../mensajes';

describe('mensajes al tutor', () => {
  it('rellena la plantilla con el primer nombre y la fecha larga', () => {
    const t = armarMensaje(PLANTILLA_BASE, { tutor: 'Carlos Ríos', mascota: 'Toby', vacuna: 'Antirrábica', fecha: '2026-03-12', clinica: 'Huellitas' });
    expect(t).toContain('Hola Carlos');
    expect(t).toContain('A Toby le toca Antirrábica el 12 de marzo de 2026');
    expect(t).toContain('Huellitas');
  });
  it('arma el número de WhatsApp con el código de Bolivia', () => {
    expect(telefonoWhatsApp('700-12345')).toBe('59170012345');
    expect(telefonoWhatsApp('+54 9 11 2345 6789')).toBe('5491123456789');
    expect(telefonoWhatsApp('123')).toBeNull();
    expect(enlaceWhatsApp('70012345', 'hola mundo')).toBe('https://wa.me/59170012345?text=hola%20mundo');
    expect(enlaceWhatsApp(null, 'x')).toBeNull();
  });
});
