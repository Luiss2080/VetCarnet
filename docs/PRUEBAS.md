# Plan de pruebas — VetCarnet

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas cubren validaciones, dosis y esquemas, carnet, turnos, panel, cuentas, intentos de acceso, avisos, reclamos, preferencias, tema, escala del texto, listas por tandas, datos demo y el respaldo con un archivo y una base SQLite reales (`node:sqlite`). Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Fichas y carnet

**Pruebas unitarias sugeridas**
- Caso correcto: veo su carnet con fechas y lotes.
- Caso borde: Dos mascotas pueden llamarse igual.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, abro una mascota | Veo su carnet con fechas y lotes |
| CP-01b | Forzar el caso borde | Dos mascotas pueden llamarse igual |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Calendario de dosis

**Pruebas unitarias sugeridas**
- Caso correcto: se calcula la próxima.
- Caso borde: El veterinario puede cambiar la fecha sugerida.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, registro una dosis | Se calcula la próxima |
| CP-02b | Forzar el caso borde | El veterinario puede cambiar la fecha sugerida |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Recordatorios

**Pruebas unitarias sugeridas**
- Caso correcto: recibo el aviso y escribo al dueño.
- Caso borde: Aplicar la dosis cancela el aviso.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, se acerca una dosis | Recibo el aviso y escribo al dueño |
| CP-03b | Forzar el caso borde | Aplicar la dosis cancela el aviso |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Solicitud de reserva

**Pruebas unitarias sugeridas**
- Caso correcto: la clínica confirma o propone otra.
- Caso borde: Una fecha pasada no se puede pedir.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, el dueño pide una fecha | La clínica confirma o propone otra |
| CP-04b | Forzar el caso borde | Una fecha pasada no se puede pedir |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-05 Panel de la clínica

**Pruebas unitarias sugeridas**
- Caso correcto: veo reservas y dosis pendientes.
- Caso borde: Solo entra personal autorizado.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, abro el panel | Veo reservas y dosis pendientes |
| CP-05b | Forzar el caso borde | Solo entra personal autorizado |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

## Permisos y errores
- [x] Denegar cada permiso y comprobar que hay alternativa o explicación (en código; repetir en un teléfono).
- [x] Llenar 1.000 registros y revisar que las listas sigan fluidas (respaldo de 1.000 mascotas: 40 filas y «Ver más»).
- [x] Actualizar desde la versión anterior sin perder datos (migraciones idempotentes; respaldos v1 se restauran).

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real (requiere teléfono).
- [x] Respaldo y restauración probados.
- [x] Textos revisados (tuteo, sin emojis).

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| 2026-12-23 | 0.1.0 | Navegador (412×915 y 820×1180) | 0 | npm test, tsc y lint en 0; respaldo de 1.000 mascotas; reclamo de punta a punta; tema oscuro |
