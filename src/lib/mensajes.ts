/** Mensajes al tutor por WhatsApp (HU-03) con una plantilla editable. */
import { fechaLarga } from './fechas';

export const PLANTILLA_BASE =
  'Hola {tutor}, te escribimos de {clinica}. A {mascota} le toca {vacuna} el {fecha}. Respóndenos para reservar un turno. ¡Gracias!';

export type DatosMensaje = { tutor: string; mascota: string; vacuna: string; fecha: string; clinica: string };

/** Reemplaza {tutor}, {mascota}, {vacuna}, {fecha} y {clinica} en la plantilla. */
export function armarMensaje(plantilla: string, d: DatosMensaje): string {
  const valores: Record<string, string> = {
    tutor: d.tutor.split(' ')[0] || d.tutor,
    mascota: d.mascota,
    vacuna: d.vacuna,
    fecha: /^\d{4}-\d{2}-\d{2}$/.test(d.fecha) ? fechaLarga(d.fecha) : d.fecha,
    clinica: d.clinica || 'tu veterinaria',
  };
  return (plantilla || PLANTILLA_BASE).replace(/\{(tutor|mascota|vacuna|fecha|clinica)\}/g, (_, k: string) => valores[k]);
}

/** Teléfono para WhatsApp: solo dígitos; 8 dígitos de Bolivia → con 591 delante. */
export function telefonoWhatsApp(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (digitos.length === 8) return `591${digitos}`;
  if (digitos.length >= 10 && digitos.length <= 15) return digitos;
  return null;
}

export function enlaceWhatsApp(telefono: string | null | undefined, texto: string): string | null {
  const numero = telefonoWhatsApp(telefono);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : null;
}
