# Especificación de la propuesta — VetCarnet

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.

**Cliente objetivo:** Veterinarias. **Usuario principal:** veterinario.

**Problema (por validar):** hoy no pueden ver las vacunas de cada mascota; ni saber cuándo toca; ni que no se pasen las dosis, o lo hacen a mano.

## 2. Alcance
### Incluido
- Fichas y carnet
- Calendario de dosis
- Recordatorios
- Solicitud de reserva (requiere servidor)
- Panel de la clínica (requiere servidor)

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Dos mascotas pueden llamarse igual.
- **RP-02** El veterinario puede cambiar la fecha sugerida.
- **RP-03** Aplicar la dosis cancela el aviso.
- **RP-04** Una fecha pasada no se puede pedir.
- **RP-05** Solo entra personal autorizado.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Fichas y carnet
**Como** veterinario **quiero** fichas y carnet **para** ver las vacunas de cada mascota.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando abro una mascota, entonces veo su carnet con fechas y lotes.
- [x] Caso borde: Dos mascotas pueden llamarse igual.

### HU-02 — Calendario de dosis
**Como** veterinario **quiero** calendario de dosis **para** saber cuándo toca.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando registro una dosis, entonces se calcula la próxima.
- [x] Caso borde: El veterinario puede cambiar la fecha sugerida.

### HU-03 — Recordatorios
**Como** veterinario **quiero** recordatorios **para** que no se pasen las dosis.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando se acerca una dosis, entonces recibo el aviso y escribo al dueño.
- [x] Caso borde: Aplicar la dosis cancela el aviso.

### HU-04 — Solicitud de reserva
**Como** veterinario **quiero** solicitud de reserva **para** reservar desde el carnet.

**Fase:** 3 — Diferenciador. **Estimación:** 5 días.

- [x] Dado que uso la app, cuando el dueño pide una fecha, entonces la clínica confirma o propone otra.
- [x] Caso borde: Una fecha pasada no se puede pedir.

### HU-05 — Panel de la clínica
**Como** veterinario **quiero** panel de la clínica **para** planificar la semana.

**Fase:** 3 — Diferenciador. **Estimación:** 5 días.

- [x] Dado que uso la app, cuando abro el panel, entonces veo reservas y dosis pendientes.
- [x] Caso borde: Solo entra personal autorizado.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Ficha y carnet compartible |
| HU-02 | Próximas dosis y editor de esquema |
| HU-03 | Recordatorios del día |
| HU-04 | Carnet web y bandeja |
| HU-05 | Panel semanal |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisa las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `duenos(nombre, telefono), mascotas(dueno_id, especie), vacunas(mascota_id, nombre, fecha, lote)` |
| HU-02 | `esquemas(especie, vacuna, intervalo_dias)` |
| HU-03 | `vacunas(aviso_id)` |
| HU-04 | `reservas(mascota_id, fecha, estado)` |
| HU-05 | `consulta de reservas y vacunas` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
- Solicitud de reserva: la clínica confirma o propone otra.
- Panel de la clínica: veo reservas y dosis pendientes.

Decisión: la 1.0 no usa servidor. Turnos y panel funcionan en el teléfono de la clínica; sincronizar entre teléfonos queda para después de la 1.0.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [x] Respaldo y restauración probados (archivo y SQLite reales).
- [ ] Piloto de dos semanas sin errores que impidan trabajar (decisión del usuario).
