import type { SQLiteDatabase } from 'expo-sqlite';

/** Una migración es SQL o una función (para pasos que deben revisar antes qué existe). */
export type Migracion = string | ((db: SQLiteDatabase) => Promise<void>);

/** Agrega una columna solo si todavía no está (ALTER TABLE ADD COLUMN no admite IF NOT EXISTS). */
export async function agregarColumna(db: SQLiteDatabase, tabla: string, columna: string, definicion: string): Promise<void> {
  const columnas = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${tabla})`);
  if (!columnas.some((c) => c.name === columna)) await db.execAsync(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${definicion}`);
}

// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado. Desde la 3, todas son idempotentes (se pueden repetir sin error).
export const MIGRACIONES: Migracion[] = [
  `CREATE TABLE duenos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE mascotas (id INTEGER PRIMARY KEY AUTOINCREMENT, dueno_id INTEGER NOT NULL REFERENCES duenos(id) ON DELETE CASCADE, nombre TEXT NOT NULL, especie TEXT NOT NULL, raza TEXT, nacimiento TEXT);
CREATE TABLE vacunas (id INTEGER PRIMARY KEY AUTOINCREMENT, mascota_id INTEGER NOT NULL REFERENCES mascotas(id) ON DELETE CASCADE, nombre TEXT NOT NULL, fecha TEXT NOT NULL, proxima TEXT);
CREATE TABLE consultas (id INTEGER PRIMARY KEY AUTOINCREMENT, mascota_id INTEGER NOT NULL REFERENCES mascotas(id) ON DELETE CASCADE, fecha TEXT NOT NULL, motivo TEXT NOT NULL, tratamiento TEXT, costo REAL NOT NULL DEFAULT 0);`,
  // 2 (HU-01 a HU-05): ficha completa, lote y tipo de la dosis, avisos, esquemas, reservas y ajustes.
  `ALTER TABLE duenos ADD COLUMN direccion TEXT;
ALTER TABLE mascotas ADD COLUMN sexo TEXT NOT NULL DEFAULT 'sin-dato';
ALTER TABLE mascotas ADD COLUMN peso REAL;
ALTER TABLE mascotas ADD COLUMN color TEXT;
ALTER TABLE mascotas ADD COLUMN notas TEXT;
ALTER TABLE vacunas ADD COLUMN lote TEXT;
ALTER TABLE vacunas ADD COLUMN tipo TEXT NOT NULL DEFAULT 'vacuna';
ALTER TABLE vacunas ADD COLUMN peso REAL;
ALTER TABLE vacunas ADD COLUMN nota TEXT;
ALTER TABLE vacunas ADD COLUMN aplicada_por TEXT;
ALTER TABLE vacunas ADD COLUMN cumplida INTEGER NOT NULL DEFAULT 0;
ALTER TABLE vacunas ADD COLUMN aviso_id TEXT;
ALTER TABLE vacunas ADD COLUMN avisado TEXT;
ALTER TABLE consultas ADD COLUMN diagnostico TEXT;
ALTER TABLE consultas ADD COLUMN peso REAL;
CREATE TABLE esquemas (id INTEGER PRIMARY KEY AUTOINCREMENT, especie TEXT NOT NULL, vacuna TEXT NOT NULL, tipo TEXT NOT NULL DEFAULT 'vacuna', intervalo_dias INTEGER NOT NULL CHECK (intervalo_dias > 0));
CREATE UNIQUE INDEX idx_esquemas_especie_vacuna ON esquemas(especie, vacuna COLLATE NOCASE);
CREATE TABLE reservas (id INTEGER PRIMARY KEY AUTOINCREMENT, mascota_id INTEGER NOT NULL REFERENCES mascotas(id) ON DELETE CASCADE, fecha TEXT NOT NULL, franja TEXT NOT NULL DEFAULT 'manana', motivo TEXT, estado TEXT NOT NULL DEFAULT 'pendiente', fecha_propuesta TEXT, respuesta TEXT, pedida_por TEXT, creada TEXT NOT NULL, actualizada TEXT NOT NULL);
CREATE TABLE ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE INDEX idx_mascotas_dueno_id ON mascotas(dueno_id);
CREATE INDEX idx_vacunas_mascota_id ON vacunas(mascota_id);
CREATE INDEX idx_vacunas_proxima ON vacunas(proxima);
CREATE INDEX idx_consultas_mascota_id ON consultas(mascota_id);
CREATE INDEX idx_reservas_mascota_id ON reservas(mascota_id);
CREATE INDEX idx_reservas_fecha ON reservas(fecha);`,
  // 3: foto de la mascota, avisos dentro de la app, favoritas y reclamos.
  async (db) => {
    await agregarColumna(db, 'mascotas', 'foto', 'TEXT');
    await db.execAsync(`CREATE TABLE IF NOT EXISTS avisos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clave TEXT NOT NULL UNIQUE,
  para TEXT NOT NULL,
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  ruta TEXT,
  creado TEXT NOT NULL,
  leido INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_avisos_para ON avisos(para, leido);
CREATE TABLE IF NOT EXISTS favoritos (
  cuenta_id INTEGER NOT NULL,
  mascota_id INTEGER NOT NULL REFERENCES mascotas(id) ON DELETE CASCADE,
  creado TEXT NOT NULL,
  PRIMARY KEY (cuenta_id, mascota_id)
);
CREATE TABLE IF NOT EXISTS reclamos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id INTEGER NOT NULL,
  autor TEXT NOT NULL,
  dueno_id INTEGER,
  categoria TEXT NOT NULL,
  asunto TEXT NOT NULL,
  detalle TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'abierto',
  respuesta TEXT,
  creado TEXT NOT NULL,
  actualizado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reclamos_cuenta ON reclamos(cuenta_id);`);
  },
];

export const TABLAS = ['duenos', 'mascotas', 'vacunas', 'consultas', 'esquemas', 'reservas', 'ajustes', 'avisos', 'favoritos', 'reclamos'] as const;
