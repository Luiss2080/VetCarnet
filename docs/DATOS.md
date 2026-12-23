# Modelo de datos — VetCarnet

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `duenos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `mascotas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| dueno_id | INTEGER | Referencia a la tabla relacionada |
| nombre | TEXT | Texto |
| especie | TEXT | Texto |
| raza | TEXT | Texto |
| nacimiento | TEXT | Fecha en formato ISO 8601 |

### `vacunas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| mascota_id | INTEGER | Referencia a la tabla relacionada |
| nombre | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |
| proxima | TEXT | Fecha en formato ISO 8601 |

### `consultas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| mascota_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |
| motivo | TEXT | Texto |
| tratamiento | TEXT | Texto |
| costo | REAL | Importe en Bs, mayor o igual a 0 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, compáralo con las tablas actuales: si un concepto ya existe con otro nombre, reutilízalo en lugar de duplicarlo, y define las referencias y valores por defecto.

### HU-01 Fichas y carnet

La tabla `duenos` ya tiene los campos necesarios (nombre, telefono).

La tabla `mascotas` ya tiene los campos necesarios (dueno_id, especie).

Columnas nuevas en `vacunas`:

```sql
ALTER TABLE vacunas ADD COLUMN lote TEXT;
```

- `lote`: texto.

Regla a respetar: Dos mascotas pueden llamarse igual.

### HU-02 Calendario de dosis

Tabla nueva `esquemas`:

```sql
CREATE TABLE esquemas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  especie TEXT,
  vacuna TEXT,
  intervalo_dias TEXT
);
```

- `especie`: texto.
- `vacuna`: texto.
- `intervalo_dias`: texto.

Regla a respetar: El veterinario puede cambiar la fecha sugerida.

### HU-03 Recordatorios

Columnas nuevas en `vacunas`:

```sql
ALTER TABLE vacunas ADD COLUMN aviso_id INTEGER;
```

- `aviso_id`: referencia a la tabla relacionada.

Regla a respetar: Aplicar la dosis cancela el aviso.

### HU-04 Solicitud de reserva

Tabla nueva `reservas`:

```sql
CREATE TABLE reservas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mascota_id INTEGER,
  fecha TEXT,
  estado TEXT
);
```

- `mascota_id`: referencia a la tabla relacionada.
- `fecha`: fecha en formato iso 8601.
- `estado`: texto.

Regla a respetar: Una fecha pasada no se puede pedir.

### HU-05 Panel de la clínica

No agrega tablas: se resuelve con una consulta de reservas y vacunas.

## 3. Integridad y validaciones
- RP-01: Dos mascotas pueden llamarse igual. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: El veterinario puede cambiar la fecha sugerida. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Aplicar la dosis cancela el aviso. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Una fecha pasada no se puede pedir. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Solo entra personal autorizado. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
