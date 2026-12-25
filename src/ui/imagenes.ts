/**
 * Catálogo central de imágenes de la app. Las pantallas importan desde aquí y nunca
 * con `require` sueltos, así cambiar una imagen es tocar una sola línea.
 * Prompts y medidas: docs/IMAGENES-CODEX.md.
 */
import type { Especie, TipoTratamiento } from '../lib/catalogo';
import { claveEspecie } from '../lib/catalogo';

export const marca = {
  icono: require('../../assets/images/marca/app-icon.png'),
};

export const cabeceras = {
  login: require('../../assets/images/cabeceras/cabecera-login.png'),
  proporcionLogin: 1536 / 977,
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  proporcionPie: 1536 / 466,
  inicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  proporcionInicio: 1536 / 685,
};

export const carnet = {
  /** Franja de ondas para el encabezado del carnet (1200×300, transparente). */
  marca: require('../../assets/images/carnet/carnet-marca.png'),
};

/** Ilustraciones de estado vacío (640×640, fondo transparente). */
export const vacios = {
  mascotas: require('../../assets/images/vacios/vacio-mascotas.png'),
  carnet: require('../../assets/images/vacios/vacio-carnet.png'),
  alDia: require('../../assets/images/vacios/vacio-al-dia.png'),
  reservas: require('../../assets/images/vacios/vacio-reservas.png'),
  visitas: require('../../assets/images/vacios/vacio-visitas.png'),
  busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
  equipo: require('../../assets/images/vacios/vacio-equipo.png'),
  error: require('../../assets/images/vacios/vacio-error.png'),
  tutores: require('../../assets/images/vacios/vacio-tutores.png'),
  notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
  favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
  ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
};

/** Bienvenida guiada (900×600, transparente). */
export const bienvenida = [
  require('../../assets/images/ilustraciones/onboarding-1.png'),
  require('../../assets/images/ilustraciones/onboarding-2.png'),
  require('../../assets/images/ilustraciones/onboarding-3.png'),
] as const;
export const proporcionBienvenida = 900 / 600;

/** Catálogo de especies (512×512, transparente). */
export const especies: Record<Especie, number> = {
  perro: require('../../assets/images/especies/especie-perro.png'),
  gato: require('../../assets/images/especies/especie-gato.png'),
  ave: require('../../assets/images/especies/especie-ave.png'),
  conejo: require('../../assets/images/especies/especie-conejo.png'),
  roedor: require('../../assets/images/especies/especie-roedor.png'),
  reptil: require('../../assets/images/especies/especie-reptil.png'),
  otro: require('../../assets/images/especies/especie-otro.png'),
};

/** Catálogo de tipos de tratamiento (512×512, transparente). */
export const tratamientos: Record<TipoTratamiento, number> = {
  vacuna: require('../../assets/images/tratamientos/tratamiento-vacuna.png'),
  interna: require('../../assets/images/tratamientos/tratamiento-interna.png'),
  externa: require('../../assets/images/tratamientos/tratamiento-externa.png'),
  otro: require('../../assets/images/tratamientos/tratamiento-otro.png'),
};

export function imagenEspecie(especie: string): number {
  return especies[claveEspecie(especie)];
}

export function imagenTratamiento(tipo: string): number {
  return tratamientos[(tipo in tratamientos ? tipo : 'otro') as TipoTratamiento];
}
