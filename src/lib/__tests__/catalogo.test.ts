import { carnetPdfPrueba } from './utilidades';
import { claveEspecie, ESQUEMAS_BASE, ESPECIES } from '../catalogo';
import { puede } from '../roles';
import { coincide } from '../texto';
import { formatearPeso, iniciales } from '../format';

describe('catálogo y roles', () => {
  it('reconoce especies escritas a mano', () => {
    expect(claveEspecie('Perro')).toBe('perro');
    expect(claveEspecie('gatito')).toBe('gato');
    expect(claveEspecie('Hámster')).toBe('roedor');
    expect(claveEspecie('Iguana')).toBe('reptil');
    expect(claveEspecie('Pez')).toBe('otro');
  });
  it('los esquemas base usan especies del catálogo', () => {
    for (const e of ESQUEMAS_BASE) expect(ESPECIES.some((x) => x.valor === e.especie)).toBe(true);
  });
  it('RP-05: el tutor no entra al panel ni a la configuración', () => {
    expect(puede('tutor', 'verPanel')).toBe(false);
    expect(puede('recepcion', 'verPanel')).toBe(true);
    expect(puede('recepcion', 'editarEsquemas')).toBe(false);
    expect(puede('veterinario', 'respaldo')).toBe(true);
  });
  it('busca sin tildes y formatea', () => {
    expect(coincide('rios', 'Carlos Ríos')).toBe(true);
    expect(coincide('', null)).toBe(true);
    expect(formatearPeso(0.35)).toBe('350 g');
    expect(formatearPeso(12.5)).toBe('12,5 kg');
    expect(iniciales('Dra. Ana Salvatierra')).toBe('AS');
  });
  it('el carnet en PDF escapa el texto y muestra las dosis', () => {
    const html = carnetPdfPrueba();
    expect(html).toContain('Carnet de Toby &lt;3');
    expect(html).toContain('Antirrábica');
    expect(html).toContain('Vencida');
  });
});
