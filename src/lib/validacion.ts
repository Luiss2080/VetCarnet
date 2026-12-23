/** Validación de los formularios (RB-01, RB-02, RB-03): devuelve un error por campo. */
import { validarProxima } from './carnet';
import { diasEntre, fechaValida } from './fechas';
import { telefonoWhatsApp } from './mensajes';

export const FALTA = 'Completa este campo';

export type Errores<T> = Partial<Record<keyof T, string>>;

/** «12,5» o «12.5» → 12.5; vacío → null; texto inválido → NaN. */
export function leerNumero(texto: string): number | null {
  const t = texto.trim().replace(',', '.');
  if (!t) return null;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

function texto(valor: string, max: number, obligatorio = true): string | undefined {
  const v = valor.trim();
  if (!v) return obligatorio ? FALTA : undefined;
  if (v.length > max) return `Máximo ${max} caracteres`;
  return undefined;
}

function fecha(valor: string, hoy: string, { obligatoria = false, futura = false } = {}): string | undefined {
  const v = valor.trim();
  if (!v) return obligatoria ? FALTA : undefined;
  if (!fechaValida(v)) return 'Usa una fecha como 2026-03-15';
  if (!futura && diasEntre(hoy, v) > 0) return 'No puede ser una fecha futura';
  return undefined;
}

export type FormTutor = { nombre: string; telefono: string; direccion: string };

export function validarTutor(f: FormTutor): Errores<FormTutor> {
  const e: Errores<FormTutor> = {};
  const n = texto(f.nombre, 60);
  if (n) e.nombre = n;
  if (f.telefono.trim() && !telefonoWhatsApp(f.telefono)) e.telefono = 'Escribe 8 dígitos (o el número con código de país)';
  const d = texto(f.direccion, 120, false);
  if (d) e.direccion = d;
  return e;
}

export type FormMascota = {
  /** Id del tutor elegido o vacío si se crea uno nuevo. */
  tutorId: string;
  tutorNombre: string;
  tutorTelefono: string;
  nombre: string;
  especie: string;
  raza: string;
  sexo: string;
  nacimiento: string;
  peso: string;
  color: string;
  notas: string;
};

export function validarMascota(f: FormMascota, hoy: string): Errores<FormMascota> {
  const e: Errores<FormMascota> = {};
  if (!f.tutorId) {
    const t = validarTutor({ nombre: f.tutorNombre, telefono: f.tutorTelefono, direccion: '' });
    if (t.nombre) e.tutorNombre = t.nombre;
    if (t.telefono) e.tutorTelefono = t.telefono;
  }
  const n = texto(f.nombre, 40);
  if (n) e.nombre = n;
  if (!f.especie) e.especie = 'Elige la especie';
  const r = texto(f.raza, 40, false);
  if (r) e.raza = r;
  const fn = fecha(f.nacimiento, hoy);
  if (fn) e.nacimiento = fn;
  const p = leerNumero(f.peso);
  if (p !== null && (Number.isNaN(p) || p <= 0 || p > 150)) e.peso = 'Peso en kg entre 0,01 y 150';
  const c = texto(f.color, 30, false);
  if (c) e.color = c;
  const no = texto(f.notas, 300, false);
  if (no) e.notas = no;
  return e;
}

export type FormDosis = { mascotaId: string; tipo: string; nombre: string; lote: string; fecha: string; proxima: string; peso: string; nota: string };

export function validarDosis(f: FormDosis, hoy: string): Errores<FormDosis> {
  const e: Errores<FormDosis> = {};
  if (!f.mascotaId) e.mascotaId = 'Elige la mascota';
  if (!f.tipo) e.tipo = 'Elige el tipo';
  const n = texto(f.nombre, 50);
  if (n) e.nombre = n;
  const l = texto(f.lote, 30, false);
  if (l) e.lote = l;
  const fa = fecha(f.fecha, hoy, { obligatoria: true });
  if (fa) e.fecha = fa;
  const px = f.proxima.trim();
  if (px) {
    if (!fechaValida(px)) e.proxima = 'Usa una fecha como 2026-03-15';
    else if (!fa) {
      const err = validarProxima(f.fecha.trim(), px);
      if (err) e.proxima = err;
    }
  }
  const p = leerNumero(f.peso);
  if (p !== null && (Number.isNaN(p) || p <= 0 || p > 150)) e.peso = 'Peso en kg entre 0,01 y 150';
  const no = texto(f.nota, 200, false);
  if (no) e.nota = no;
  return e;
}

export type FormVisita = { fecha: string; motivo: string; diagnostico: string; tratamiento: string; costo: string; peso: string };

export function validarVisita(f: FormVisita, hoy: string): Errores<FormVisita> {
  const e: Errores<FormVisita> = {};
  const fa = fecha(f.fecha, hoy, { obligatoria: true });
  if (fa) e.fecha = fa;
  const m = texto(f.motivo, 80);
  if (m) e.motivo = m;
  const d = texto(f.diagnostico, 200, false);
  if (d) e.diagnostico = d;
  const t = texto(f.tratamiento, 300, false);
  if (t) e.tratamiento = t;
  const c = leerNumero(f.costo);
  if (c === null) e.costo = FALTA;
  else if (Number.isNaN(c) || c < 0) e.costo = 'Monto en Bs mayor o igual a 0';
  else if (c > 100000) e.costo = 'Revisa el monto';
  const p = leerNumero(f.peso);
  if (p !== null && (Number.isNaN(p) || p <= 0 || p > 150)) e.peso = 'Peso en kg entre 0,01 y 150';
  return e;
}

export type FormEsquema = { especie: string; vacuna: string; tipo: string; intervalo: string };

export function validarEsquema(f: FormEsquema): Errores<FormEsquema> {
  const e: Errores<FormEsquema> = {};
  if (!f.especie) e.especie = 'Elige la especie';
  if (!f.tipo) e.tipo = 'Elige el tipo';
  const v = texto(f.vacuna, 50);
  if (v) e.vacuna = v;
  const i = leerNumero(f.intervalo);
  if (i === null) e.intervalo = FALTA;
  else if (Number.isNaN(i) || !Number.isInteger(i) || i < 1 || i > 1825) e.intervalo = 'Días enteros entre 1 y 1825';
  return e;
}

export type FormClinica = { nombre: string; telefono: string; direccion: string; plantilla: string };

export function validarClinica(f: FormClinica): Errores<FormClinica> {
  const e: Errores<FormClinica> = {};
  const n = texto(f.nombre, 60);
  if (n) e.nombre = n;
  if (f.telefono.trim() && !telefonoWhatsApp(f.telefono)) e.telefono = 'Escribe 8 dígitos (o el número con código de país)';
  const d = texto(f.direccion, 120, false);
  if (d) e.direccion = d;
  const p = texto(f.plantilla, 400);
  if (p) e.plantilla = p;
  else if (!f.plantilla.includes('{mascota}')) e.plantilla = 'Incluye {mascota} para que el tutor sepa de quién se trata';
  return e;
}
