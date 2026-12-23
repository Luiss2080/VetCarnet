# Especificación — VetCarnet

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.

**Cliente objetivo:** Veterinarias. **Usuario principal:** veterinario.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Ver las vacunas de cada mascota.
- Saber cuándo toca.
- Que no se pasen las dosis.
- Reservar desde el carnet.
- Planificar la semana.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Fichas y carnet.
- Calendario de dosis.
- Recordatorios.
- Solicitud de reserva (requiere servidor).
- Panel de la clínica (requiere servidor).
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Dos mascotas pueden llamarse igual.
- **RP-02** El veterinario puede cambiar la fecha sugerida.
- **RP-03** Aplicar la dosis cancela el aviso.
- **RP-04** Una fecha pasada no se puede pedir.
- **RP-05** Solo entra personal autorizado.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Fichas y carnet

**Como** veterinario **quiero** fichas y carnet **para** ver las vacunas de cada mascota.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro una mascota, entonces veo su carnet con fechas y lotes.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Dos mascotas pueden llamarse igual».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Calendario de dosis

**Como** veterinario **quiero** calendario de dosis **para** saber cuándo toca.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro una dosis, entonces se calcula la próxima.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «El veterinario puede cambiar la fecha sugerida».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Recordatorios

**Como** veterinario **quiero** recordatorios **para** que no se pasen las dosis.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando se acerca una dosis, entonces recibo el aviso y escribo al dueño.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Aplicar la dosis cancela el aviso».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Solicitud de reserva

**Como** veterinario **quiero** solicitud de reserva **para** reservar desde el carnet.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando el dueño pide una fecha, entonces la clínica confirma o propone otra.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Una fecha pasada no se puede pedir».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Panel de la clínica

**Como** veterinario **quiero** panel de la clínica **para** planificar la semana.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro el panel, entonces veo reservas y dosis pendientes.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Solo entra personal autorizado».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Ficha y carnet compartible.
- HU-02: Próximas dosis y editor de esquema.
- HU-03: Recordatorios del día.
- HU-04: Carnet web y bandeja.
- HU-05: Panel semanal.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `duenos`, `mascotas`, `vacunas`, `consultas`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Dos mascotas pueden llamarse igual.
- El veterinario puede cambiar la fecha sugerida.
- Aplicar la dosis cancela el aviso.
- Una fecha pasada no se puede pedir.
- Solo entra personal autorizado.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-sharing | Compartir archivos |
| expo-notifications | Avisos locales |
| react-native-svg | Gráficos de estadísticas (la propuesta no usa firma) |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |
| Costo y caídas del servidor | La app sigue registrando sin conexión y reintenta |

## 10. Criterios para lanzar la 1.0.0
- [x] Todas las historias aceptadas (ver [AUDITORIA.md](AUDITORIA.md)).
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión (requiere teléfono; el APK lo genera el usuario).
- [x] Respaldo y restauración probados (archivo y SQLite reales, y en el navegador).
- [ ] Piloto de dos semanas sin errores que impidan trabajar (decisión del usuario).

## 11. Glosario
- **duenos**: tabla con nombre, telefono.
- **mascotas**: tabla con dueno id, nombre, especie, raza, nacimiento.
- **vacunas**: tabla con mascota id, nombre, fecha, proxima.
- **consultas**: tabla con mascota id, fecha, motivo, tratamiento, costo.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intenta de nuevo. |
| Campo vacío | Completa este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Dos mascotas pueden llamarse igual. |
| RP-02 | El veterinario puede cambiar la fecha sugerida. |
| RP-03 | Aplicar la dosis cancela el aviso. |
| RP-04 | Una fecha pasada no se puede pedir. |
| RP-05 | Solo entra personal autorizado. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Ficha y carnet compartible | duenos(nombre, telefono), mascotas(dueno_id, especie), vacunas(mascota_id, nombre, fecha, lote) |
| HU-02 | RP-02 | Próximas dosis y editor de esquema | esquemas(especie, vacuna, intervalo_dias) |
| HU-03 | RP-03 | Recordatorios del día | vacunas(aviso_id) |
| HU-04 | RP-04 | Carnet web y bandeja | reservas(mascota_id, fecha, estado) |
| HU-05 | RP-05 | Panel semanal | consulta de reservas y vacunas |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
