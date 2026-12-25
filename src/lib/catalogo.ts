/** Catálogos de la app: especies, tipos de tratamiento, sexo y franjas de turno. */

export type Especie = 'perro' | 'gato' | 'ave' | 'conejo' | 'roedor' | 'reptil' | 'otro';
export type TipoTratamiento = 'vacuna' | 'interna' | 'externa' | 'otro';
export type Sexo = 'macho' | 'hembra' | 'sin-dato';
export type Franja = 'manana' | 'tarde';

export const ESPECIES: { valor: Especie; texto: string; plural: string }[] = [
  { valor: 'perro', texto: 'Perro', plural: 'Perros' },
  { valor: 'gato', texto: 'Gato', plural: 'Gatos' },
  { valor: 'ave', texto: 'Ave', plural: 'Aves' },
  { valor: 'conejo', texto: 'Conejo', plural: 'Conejos' },
  { valor: 'roedor', texto: 'Roedor', plural: 'Roedores' },
  { valor: 'reptil', texto: 'Reptil', plural: 'Reptiles' },
  { valor: 'otro', texto: 'Otra', plural: 'Otras' },
];

export const TIPOS: { valor: TipoTratamiento; texto: string; corto: string; icono: 'shield-checkmark' | 'medkit' | 'water' | 'bandage' }[] = [
  { valor: 'vacuna', texto: 'Vacuna', corto: 'Vacuna', icono: 'shield-checkmark' },
  { valor: 'interna', texto: 'Desparasitación interna', corto: 'Desp. interna', icono: 'medkit' },
  { valor: 'externa', texto: 'Desparasitación externa', corto: 'Desp. externa', icono: 'water' },
  { valor: 'otro', texto: 'Otro tratamiento', corto: 'Otro', icono: 'bandage' },
];

export const SEXOS: { valor: Sexo; texto: string }[] = [
  { valor: 'macho', texto: 'Macho' },
  { valor: 'hembra', texto: 'Hembra' },
  { valor: 'sin-dato', texto: 'Sin dato' },
];

export const FRANJAS: { valor: Franja; texto: string; horario: string }[] = [
  { valor: 'manana', texto: 'Por la mañana', horario: '08:30 a 12:30' },
  { valor: 'tarde', texto: 'Por la tarde', horario: '14:30 a 19:00' },
];

/** Nombre visible de una especie guardada (texto libre de versiones viejas incluido). */
export function textoEspecie(especie: string): string {
  return ESPECIES.find((e) => e.valor === especie)?.texto ?? (especie ? especie.charAt(0).toUpperCase() + especie.slice(1) : 'Otra');
}

/** Clave de catálogo para una especie escrita a mano («Perro», «gatito»…). */
export function claveEspecie(especie: string): Especie {
  const t = especie.trim().toLowerCase();
  const directa = ESPECIES.find((e) => e.valor === t || e.texto.toLowerCase() === t);
  if (directa) return directa.valor;
  if (/perr|can/.test(t)) return 'perro';
  if (/gat|fel/.test(t)) return 'gato';
  if (/lor|ave|pájar|pajar|canari|perico/.test(t)) return 'ave';
  if (/conej/.test(t)) return 'conejo';
  if (/hámster|hamster|cobay|rat|roed|chinchill/.test(t)) return 'roedor';
  if (/tortug|igua|serp|reptil|lagart/.test(t)) return 'reptil';
  return 'otro';
}

export function textoTipo(tipo: string): string {
  return TIPOS.find((t) => t.valor === tipo)?.texto ?? 'Tratamiento';
}

export function textoSexo(sexo: string | null | undefined): string {
  return SEXOS.find((s) => s.valor === sexo)?.texto ?? 'Sin dato';
}

export function textoFranja(franja: string): string {
  const f = FRANJAS.find((x) => x.valor === franja);
  return f ? `${f.texto} (${f.horario})` : franja;
}

/** Esquemas sugeridos al crear una clínica (nombres genéricos, sin marcas). */
export const ESQUEMAS_BASE: { especie: Especie; vacuna: string; tipo: TipoTratamiento; intervalo_dias: number }[] = [
  { especie: 'perro', vacuna: 'Séxtuple canina', tipo: 'vacuna', intervalo_dias: 365 },
  { especie: 'perro', vacuna: 'Antirrábica', tipo: 'vacuna', intervalo_dias: 365 },
  { especie: 'perro', vacuna: 'Tos de las perreras', tipo: 'vacuna', intervalo_dias: 365 },
  { especie: 'perro', vacuna: 'Desparasitante oral', tipo: 'interna', intervalo_dias: 90 },
  { especie: 'perro', vacuna: 'Pipeta antipulgas', tipo: 'externa', intervalo_dias: 30 },
  { especie: 'gato', vacuna: 'Triple felina', tipo: 'vacuna', intervalo_dias: 365 },
  { especie: 'gato', vacuna: 'Antirrábica', tipo: 'vacuna', intervalo_dias: 365 },
  { especie: 'gato', vacuna: 'Leucemia felina', tipo: 'vacuna', intervalo_dias: 365 },
  { especie: 'gato', vacuna: 'Desparasitante oral', tipo: 'interna', intervalo_dias: 90 },
  { especie: 'gato', vacuna: 'Pipeta antipulgas', tipo: 'externa', intervalo_dias: 30 },
  { especie: 'conejo', vacuna: 'Mixomatosis', tipo: 'vacuna', intervalo_dias: 180 },
  { especie: 'conejo', vacuna: 'Desparasitante oral', tipo: 'interna', intervalo_dias: 90 },
  { especie: 'ave', vacuna: 'Desparasitante oral', tipo: 'interna', intervalo_dias: 180 },
  { especie: 'roedor', vacuna: 'Desparasitante oral', tipo: 'interna', intervalo_dias: 180 },
  { especie: 'reptil', vacuna: 'Control parasitario', tipo: 'interna', intervalo_dias: 365 },
];
