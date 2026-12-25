import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO, sumarDias } from '../lib/fechas';
import { PLANTILLA_BASE } from '../lib/mensajes';

/** Base de la clínica de demostración con datos (ver docs/CREDENCIALES.md). */
export const BASE_DEMO_CON_DATOS = 'vetcarnet-demo-huellitas.db';
/** Base de la clínica de demostración vacía (estados vacíos). */
export const BASE_DEMO_VACIA = 'vetcarnet-demo-nueva.db';
/** Ficha (`duenos.id`) del tutor de demostración: es el primero que se siembra. */
export const DUENO_DEMO_TUTOR = 1;

const MARCA = 'demo_sembrado';
/** Los reclamos se siembran aparte: así llegan también a una base demo sembrada antes de que existieran. */
const MARCA_RECLAMOS = 'demo_reclamos';

type TutorDemo = { nombre: string; telefono: string; direccion: string };
type MascotaDemo = { tutor: number; nombre: string; especie: string; raza: string; sexo: string; nacio: number; peso: number; color: string; notas?: string };
/** fecha y próxima en días desde hoy; `cumplida` = ya se aplicó una dosis posterior del mismo producto. */
type DosisDemo = { mascota: number; nombre: string; tipo: string; fecha: number; proxima: number | null; cumplida?: boolean; nota?: string };
type VisitaDemo = { mascota: number; fecha: number; motivo: string; diagnostico?: string; tratamiento?: string; costo: number; peso?: number };
type ReservaDemo = { mascota: number; fecha: number; franja: string; motivo: string; estado: string; propuesta?: number; respuesta?: string; por: string };

/** Personas y mascotas inventadas, sin marcas reales. El primer tutor es el de la cuenta «tutor». */
export const TUTORES_DEMO: TutorDemo[] = [
  { nombre: 'Carlos Ríos', telefono: '70012345', direccion: 'Calle Los Pinos 145, barrio Equipetrol' },
  { nombre: 'María Fernanda Justiniano', telefono: '71234567', direccion: 'Av. Las Américas 820' },
  { nombre: 'Jorge Áñez', telefono: '72345678', direccion: 'Calle Warnes 33' },
  { nombre: 'Sofía Vargas', telefono: '73456789', direccion: 'Condominio Las Palmeras, casa 12' },
  { nombre: 'Diego Roca', telefono: '74567890', direccion: 'Calle Ñuflo de Chávez 210' },
  { nombre: 'Valeria Montaño', telefono: '75678901', direccion: 'Av. Beni 1450' },
  { nombre: 'Raúl Céspedes', telefono: '76789012', direccion: 'Calle Libertad 77' },
  { nombre: 'Gabriela Suárez', telefono: '77890123', direccion: 'Av. Piraí 560' },
];

export const MASCOTAS_DEMO: MascotaDemo[] = [
  { tutor: 0, nombre: 'Toby', especie: 'perro', raza: 'Labrador mestizo', sexo: 'macho', nacio: -1100, peso: 28.4, color: 'Dorado', notas: 'Le dan miedo los truenos. Alérgico al pollo.' },
  { tutor: 0, nombre: 'Michi', especie: 'gato', raza: 'Doméstico de pelo corto', sexo: 'hembra', nacio: -800, peso: 4.1, color: 'Atigrado gris', notas: 'Esterilizada.' },
  { tutor: 1, nombre: 'Luna', especie: 'perro', raza: 'Caniche', sexo: 'hembra', nacio: -1500, peso: 6.2, color: 'Blanco' },
  { tutor: 1, nombre: 'Simón', especie: 'gato', raza: 'Siamés', sexo: 'macho', nacio: -400, peso: 3.6, color: 'Crema y café' },
  { tutor: 2, nombre: 'Rocky', especie: 'perro', raza: 'Pastor alemán', sexo: 'macho', nacio: -2000, peso: 34, color: 'Negro y fuego', notas: 'Displasia leve de cadera.' },
  { tutor: 3, nombre: 'Kiwi', especie: 'ave', raza: 'Periquito', sexo: 'macho', nacio: -300, peso: 0.04, color: 'Verde y amarillo' },
  { tutor: 3, nombre: 'Copito', especie: 'conejo', raza: 'Cabeza de león', sexo: 'hembra', nacio: -500, peso: 1.8, color: 'Blanco' },
  { tutor: 4, nombre: 'Max', especie: 'perro', raza: 'Beagle', sexo: 'macho', nacio: -150, peso: 9.3, color: 'Tricolor', notas: 'Cachorro: completando el plan de vacunas.' },
  { tutor: 5, nombre: 'Luna', especie: 'gato', raza: 'Persa', sexo: 'hembra', nacio: -900, peso: 4.4, color: 'Gris humo' },
  { tutor: 6, nombre: 'Manchas', especie: 'perro', raza: 'Dálmata', sexo: 'hembra', nacio: -2600, peso: 24, color: 'Blanco con manchas negras' },
  { tutor: 7, nombre: 'Pelusa', especie: 'roedor', raza: 'Hámster sirio', sexo: 'hembra', nacio: -200, peso: 0.13, color: 'Dorado' },
  { tutor: 7, nombre: 'Lenta', especie: 'reptil', raza: 'Tortuga terrestre', sexo: 'hembra', nacio: -3000, peso: 1.2, color: 'Verde oliva' },
  { tutor: 4, nombre: 'Nala', especie: 'gato', raza: 'Mestizo', sexo: 'hembra', nacio: -60, peso: 1.1, color: 'Carey', notas: 'Recién adoptada: falta empezar el carnet.' },
];

export const DOSIS_DEMO: DosisDemo[] = [
  { mascota: 0, nombre: 'Séxtuple canina', tipo: 'vacuna', fecha: -705, proxima: -340, cumplida: true },
  { mascota: 0, nombre: 'Séxtuple canina', tipo: 'vacuna', fecha: -340, proxima: 25 },
  { mascota: 0, nombre: 'Antirrábica', tipo: 'vacuna', fecha: -370, proxima: -5 },
  { mascota: 0, nombre: 'Desparasitante oral', tipo: 'interna', fecha: -85, proxima: 5 },
  { mascota: 0, nombre: 'Pipeta antipulgas', tipo: 'externa', fecha: -28, proxima: 2 },
  { mascota: 1, nombre: 'Triple felina', tipo: 'vacuna', fecha: -200, proxima: 165 },
  { mascota: 1, nombre: 'Antirrábica', tipo: 'vacuna', fecha: -365, proxima: 0 },
  { mascota: 1, nombre: 'Desparasitante oral', tipo: 'interna', fecha: -100, proxima: -10 },
  { mascota: 2, nombre: 'Séxtuple canina', tipo: 'vacuna', fecha: -30, proxima: 335 },
  { mascota: 2, nombre: 'Antirrábica', tipo: 'vacuna', fecha: -30, proxima: 335 },
  { mascota: 2, nombre: 'Pipeta antipulgas', tipo: 'externa', fecha: -20, proxima: 10 },
  { mascota: 3, nombre: 'Triple felina', tipo: 'vacuna', fecha: -358, proxima: 7 },
  { mascota: 3, nombre: 'Leucemia felina', tipo: 'vacuna', fecha: -358, proxima: 7 },
  { mascota: 4, nombre: 'Antirrábica', tipo: 'vacuna', fecha: -400, proxima: -35 },
  { mascota: 4, nombre: 'Séxtuple canina', tipo: 'vacuna', fecha: -380, proxima: -15 },
  { mascota: 4, nombre: 'Desparasitante oral', tipo: 'interna', fecha: -60, proxima: 30 },
  { mascota: 5, nombre: 'Desparasitante oral', tipo: 'interna', fecha: -170, proxima: 10 },
  { mascota: 6, nombre: 'Mixomatosis', tipo: 'vacuna', fecha: -175, proxima: 5 },
  { mascota: 7, nombre: 'Séxtuple canina', tipo: 'vacuna', fecha: -42, proxima: -21, cumplida: true, nota: 'Primera dosis de cachorro' },
  { mascota: 7, nombre: 'Séxtuple canina', tipo: 'vacuna', fecha: -21, proxima: 0, nota: 'Segunda dosis de cachorro' },
  { mascota: 7, nombre: 'Desparasitante oral', tipo: 'interna', fecha: -21, proxima: 3 },
  { mascota: 8, nombre: 'Triple felina', tipo: 'vacuna', fecha: -100, proxima: 265 },
  { mascota: 8, nombre: 'Desparasitante oral', tipo: 'interna', fecha: -88, proxima: 2 },
  { mascota: 9, nombre: 'Antirrábica', tipo: 'vacuna', fecha: -360, proxima: 5 },
  { mascota: 9, nombre: 'Séxtuple canina', tipo: 'vacuna', fecha: -360, proxima: 5 },
  { mascota: 9, nombre: 'Tos de las perreras', tipo: 'vacuna', fecha: -200, proxima: 165 },
  { mascota: 10, nombre: 'Desparasitante oral', tipo: 'interna', fecha: -30, proxima: 150 },
  { mascota: 11, nombre: 'Control parasitario', tipo: 'interna', fecha: -300, proxima: 65 },
];

export const VISITAS_DEMO: VisitaDemo[] = [
  { mascota: 0, fecha: -370, motivo: 'Control anual y vacunas', diagnostico: 'Sano, buen peso', costo: 180, peso: 27.9 },
  { mascota: 0, fecha: -120, motivo: 'Se rasca la oreja', diagnostico: 'Otitis externa leve, oído derecho', tratamiento: 'Gotas óticas cada 12 h por 7 días', costo: 120, peso: 28.4 },
  { mascota: 1, fecha: -200, motivo: 'Control y vacuna triple', diagnostico: 'Sana', costo: 150, peso: 4.1 },
  { mascota: 4, fecha: -60, motivo: 'Cojea de la pata trasera', diagnostico: 'Displasia leve de cadera', tratamiento: 'Antiinflamatorio 5 días y reposo', costo: 250, peso: 34 },
  { mascota: 7, fecha: -42, motivo: 'Primera consulta de cachorro', diagnostico: 'Sano', tratamiento: 'Plan de vacunas y desparasitación', costo: 100, peso: 6.8 },
  { mascota: 2, fecha: -30, motivo: 'Vacunas y control', costo: 90, peso: 6.2 },
  { mascota: 6, fecha: -175, motivo: 'Control dental', diagnostico: 'Incisivos largos', tratamiento: 'Limado y heno a voluntad', costo: 80, peso: 1.8 },
];

export const RESERVAS_DEMO: ReservaDemo[] = [
  { mascota: 0, fecha: 2, franja: 'manana', motivo: 'Refuerzo de la antirrábica', estado: 'pendiente', por: 'Carlos Ríos' },
  { mascota: 1, fecha: 1, franja: 'tarde', motivo: 'Antirrábica y desparasitación', estado: 'propuesta', propuesta: 3, respuesta: 'Ese día estamos completos, ¿te sirve el turno de la mañana?', por: 'Carlos Ríos' },
  { mascota: 4, fecha: 1, franja: 'tarde', motivo: 'Ponerse al día con las vacunas', estado: 'confirmada', por: 'Recepción' },
  { mascota: 3, fecha: 4, franja: 'manana', motivo: 'Refuerzo anual', estado: 'confirmada', por: 'Recepción' },
  { mascota: 7, fecha: 0, franja: 'manana', motivo: 'Tercera dosis de cachorro', estado: 'confirmada', por: 'Diego Roca' },
  { mascota: 9, fecha: 5, franja: 'tarde', motivo: 'Vacunas anuales', estado: 'pendiente', por: 'Raúl Céspedes' },
  { mascota: 2, fecha: -30, franja: 'manana', motivo: 'Vacunas y baño', estado: 'atendida', por: 'Recepción' },
  { mascota: 6, fecha: -10, franja: 'tarde', motivo: 'Control', estado: 'cancelada', por: 'Sofía Vargas' },
];

/** Reclamos en los tres estados: `autor` 'tutor' es Carlos Ríos (cuenta tutor) y 'recepcion' es Lucía Paz. */
type ReclamoDemo = { autor: 'tutor' | 'recepcion'; categoria: string; asunto: string; detalle: string; estado: 'abierto' | 'revision' | 'resuelto'; respuesta?: string; dias: number };
export const RECLAMOS_DEMO: ReclamoDemo[] = [
  { autor: 'tutor', categoria: 'turnos', asunto: 'Esperé 40 minutos con turno', detalle: 'Tenía turno confirmado a la mañana para Toby y me atendieron casi una hora después.', estado: 'abierto', dias: -1 },
  { autor: 'tutor', categoria: 'carnet', asunto: 'No me llegó el aviso de Michi', detalle: 'La desparasitación de Michi venció y no recibí ningún recordatorio en el teléfono.', estado: 'revision', respuesta: 'Lo estamos revisando. Mientras tanto te escribimos por WhatsApp un día antes de cada dosis.', dias: -4 },
  { autor: 'tutor', categoria: 'atencion', asunto: 'Cambio de horario del sábado', detalle: 'Quisiera saber si el sábado atienden hasta el mediodía o toda la tarde.', estado: 'resuelto', respuesta: 'Los sábados atendemos de 9:00 a 13:00. Ya lo agregamos en los datos de la clínica.', dias: -12 },
  { autor: 'recepcion', categoria: 'app', asunto: 'Imprimir la agenda del día', detalle: 'Sería útil poder compartir la lista de turnos del día para tenerla en el mostrador.', estado: 'abierto', dias: -2 },
];

/** Lote inventado y estable para cada dosis. */
const lote = (i: number) => `L${(((i + 3) * 7919) % 9000) + 1000}-${'ABCDEFGH'[i % 8]}`;

/**
 * Siembra la clínica «Veterinaria Huellitas»: 8 tutores, 13 mascotas de 6 especies, dosis vencidas,
 * de hoy y próximas, visitas y turnos en todos los estados. Solo la primera vez.
 */
export async function sembrarDatosDemo(db: SQLiteDatabase): Promise<void> {
  const ya = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', MARCA);
  if (ya) return;
  const hoy = hoyISO();
  const dia = (d: number) => sumarDias(hoy, d);
  await db.withTransactionAsync(async () => {
    const tutores: number[] = [];
    for (const t of TUTORES_DEMO) {
      tutores.push((await db.runAsync('INSERT INTO duenos (nombre, telefono, direccion) VALUES (?, ?, ?)', t.nombre, t.telefono, t.direccion)).lastInsertRowId);
    }
    const mascotas: number[] = [];
    for (const m of MASCOTAS_DEMO) {
      const r = await db.runAsync(
        'INSERT INTO mascotas (dueno_id, nombre, especie, raza, sexo, nacimiento, peso, color, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        tutores[m.tutor], m.nombre, m.especie, m.raza, m.sexo, dia(m.nacio), m.peso, m.color, m.notas ?? null,
      );
      mascotas.push(r.lastInsertRowId);
    }
    let i = 0;
    for (const d of DOSIS_DEMO) {
      await db.runAsync(
        'INSERT INTO vacunas (mascota_id, nombre, tipo, fecha, proxima, lote, nota, aplicada_por, cumplida) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        mascotas[d.mascota], d.nombre, d.tipo, dia(d.fecha), d.proxima === null ? null : dia(d.proxima), lote(i++), d.nota ?? null, 'Dra. Ana Salvatierra', d.cumplida ? 1 : 0,
      );
    }
    for (const v of VISITAS_DEMO) {
      await db.runAsync(
        'INSERT INTO consultas (mascota_id, fecha, motivo, diagnostico, tratamiento, costo, peso) VALUES (?, ?, ?, ?, ?, ?, ?)',
        mascotas[v.mascota], dia(v.fecha), v.motivo, v.diagnostico ?? null, v.tratamiento ?? null, v.costo, v.peso ?? null,
      );
    }
    for (const r of RESERVAS_DEMO) {
      const creada = new Date(Date.now() + Math.min(r.fecha - 3, -1) * 86_400_000).toISOString();
      await db.runAsync(
        'INSERT INTO reservas (mascota_id, fecha, franja, motivo, estado, fecha_propuesta, respuesta, pedida_por, creada, actualizada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        mascotas[r.mascota], dia(r.fecha), r.franja, r.motivo, r.estado, r.propuesta === undefined ? null : dia(r.propuesta), r.respuesta ?? null, r.por, creada, creada,
      );
    }
    const ajustes: [string, string][] = [
      ['clinica_nombre', 'Veterinaria Huellitas'],
      ['clinica_telefono', '33456789'],
      ['clinica_direccion', 'Calle Sucre 245, Santa Cruz'],
      ['clinica_plantilla', PLANTILLA_BASE],
      [MARCA, hoy],
    ];
    for (const [c, v] of ajustes) await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', c, v);
  });
}

/**
 * Siembra los reclamos de demostración (una sola vez). Necesita los id de las cuentas «tutor» y «recepcion»,
 * que viven en la base de cuentas; sin ellos no hace nada.
 */
export async function sembrarReclamosDemo(db: SQLiteDatabase, cuentas: { tutor: number | null; recepcion: number | null }): Promise<void> {
  if (cuentas.tutor === null || cuentas.recepcion === null) return;
  const ya = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', MARCA_RECLAMOS);
  if (ya) return;
  const ahora = Date.now();
  await db.withTransactionAsync(async () => {
    for (const r of RECLAMOS_DEMO) {
      const creado = new Date(ahora + r.dias * 86_400_000).toISOString();
      const actualizado = r.estado === 'abierto' ? creado : new Date(ahora + (r.dias + 1) * 86_400_000).toISOString();
      const tutor = r.autor === 'tutor';
      await db.runAsync(
        'INSERT INTO reclamos (cuenta_id, autor, dueno_id, categoria, asunto, detalle, estado, respuesta, creado, actualizado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        tutor ? cuentas.tutor! : cuentas.recepcion!, tutor ? TUTORES_DEMO[0].nombre : 'Lucía Paz', tutor ? DUENO_DEMO_TUTOR : null,
        r.categoria, r.asunto, r.detalle, r.estado, r.respuesta ?? null, creado, actualizado,
      );
    }
    await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', MARCA_RECLAMOS, hoyISO());
  });
}
