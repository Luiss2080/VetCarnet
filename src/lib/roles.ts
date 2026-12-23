/** Roles de las cuentas locales y qué puede hacer cada uno (RP-05: solo personal autorizado). */
export type Rol = 'veterinario' | 'recepcion' | 'tutor';

export type Accion =
  | 'gestionarMascotas'
  | 'gestionarTutores'
  | 'aplicarDosis'
  | 'registrarVisitas'
  | 'verRecordatorios'
  | 'responderReservas'
  | 'pedirReserva'
  | 'verPanel'
  | 'editarEsquemas'
  | 'gestionarEquipo'
  | 'datosClinica'
  | 'respaldo'
  | 'borrar';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  veterinario: [
    'gestionarMascotas',
    'gestionarTutores',
    'aplicarDosis',
    'registrarVisitas',
    'verRecordatorios',
    'responderReservas',
    'pedirReserva',
    'verPanel',
    'editarEsquemas',
    'gestionarEquipo',
    'datosClinica',
    'respaldo',
    'borrar',
  ],
  // Recepción atiende el mostrador: fichas, dosis, visitas, avisos y turnos; no configura la clínica.
  recepcion: ['gestionarMascotas', 'gestionarTutores', 'aplicarDosis', 'registrarVisitas', 'verRecordatorios', 'responderReservas', 'pedirReserva', 'verPanel'],
  // El tutor solo ve sus mascotas y pide turnos.
  tutor: ['pedirReserva'],
};

export function puede(rol: Rol, accion: Accion): boolean {
  return PERMISOS[rol].includes(accion);
}

export function esPersonal(rol: Rol): boolean {
  return rol !== 'tutor';
}

export function etiquetaRol(rol: Rol): string {
  return rol === 'veterinario' ? 'Veterinario/a' : rol === 'recepcion' ? 'Recepción' : 'Tutor/a';
}
