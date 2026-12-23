import { htmlCarnet } from '../carnetPdf';

export function carnetPdfPrueba(): string {
  return htmlCarnet({
    clinica: { nombre: 'Huellitas', telefono: '33456789', direccion: '' },
    mascota: { nombre: 'Toby <3', especie: 'perro', raza: 'Mestizo', sexo: 'macho', nacimiento: '2023-01-01', peso: 28, color: 'Dorado', tutor: 'Carlos', telefono: null },
    dosis: [{ nombre: 'Antirrábica', tipo: 'vacuna', fecha: '2025-03-01', proxima: '2026-03-01', lote: 'L1', cumplida: 0 }],
    hoy: '2026-03-10',
  });
}
