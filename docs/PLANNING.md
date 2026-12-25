# Plan de desarrollo — VetCarnet

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.

La app está completa y funciona sin conexión (ver [ESTADO.md](ESTADO.md) y el cumplimiento en [AUDITORIA.md](AUDITORIA.md)). Falta probarla en un teléfono físico y el piloto.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usa los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Prueba en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [x] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 7 | 11 | 15 |
| 3 | Diferenciador | 10 | 21 | 12 |
| 4 | Piloto y lanzamiento | 12 | 33 | 8 |

Total: **33 días**. Si una fase se pasa del doble, recorta alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h) — hecho en el navegador; falta repetirlo en un teléfono físico
- [x] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [x] Creo, edito, borro y consulto en modo avión sin errores.
- [x] Los datos siguen ahí al reiniciar la app.
- [x] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 7 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Fichas y carnet), HU-02 (Calendario de dosis), HU-03 (Recordatorios).

### HU-01 — Fichas y carnet

**Como** veterinario **quiero** fichas y carnet **para** ver las vacunas de cada mascota.

- **Datos sugeridos:** `duenos(nombre, telefono), mascotas(dueno_id, especie), vacunas(mascota_id, nombre, fecha, lote)`
- **Pantalla:** Ficha y carnet compartible
- **Caso borde:** Dos mascotas pueden llamarse igual

**Tareas**
- [x] **F2-T1** Datos (duenos(nombre, telefono), mascotas(dueno_id, especie), vacunas(mascota_id, nombre, fecha, lote)) con migración y consultas (3.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Dos mascotas pueden llamarse igual» (4.5 h)
- [x] **F2-T3** Pantalla (Ficha y carnet compartible) (6.5 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [x] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h) — hecho en el navegador; falta repetirlo en un teléfono físico

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando abro una mascota, entonces veo su carnet con fechas y lotes.
- [x] Caso borde: Dos mascotas pueden llamarse igual.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Calendario de dosis

**Como** veterinario **quiero** calendario de dosis **para** saber cuándo toca.

- **Datos sugeridos:** `esquemas(especie, vacuna, intervalo_dias)`
- **Pantalla:** Próximas dosis y editor de esquema
- **Caso borde:** El veterinario puede cambiar la fecha sugerida

**Tareas**
- [x] **F2-T6** Datos (esquemas(especie, vacuna, intervalo_dias)) con migración y consultas (2.5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «El veterinario puede cambiar la fecha sugerida» (3 h)
- [x] **F2-T8** Pantalla (Próximas dosis y editor de esquema) (4 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [x] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (1 h) — hecho en el navegador; falta repetirlo en un teléfono físico

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro una dosis, entonces se calcula la próxima.
- [x] Caso borde: El veterinario puede cambiar la fecha sugerida.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Recordatorios

**Como** veterinario **quiero** recordatorios **para** que no se pasen las dosis.

- **Datos sugeridos:** `vacunas(aviso_id)`
- **Pantalla:** Recordatorios del día
- **Caso borde:** Aplicar la dosis cancela el aviso

**Tareas**
- [x] **F2-T11** Datos (vacunas(aviso_id)) con migración y consultas (2.5 h)
- [x] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Aplicar la dosis cancela el aviso» (3 h)
- [x] **F2-T13** Pantalla (Recordatorios del día) (4 h)
- [x] **F2-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [x] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (1 h) — hecho en el navegador; falta repetirlo en un teléfono físico

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando se acerca una dosis, entonces recibo el aviso y escribo al dueño.
- [x] Caso borde: Aplicar la dosis cancela el aviso.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: veo su carnet con fechas y lotes.
- [x] HU-02: se calcula la próxima.
- [x] HU-03: recibo el aviso y escribo al dueño.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 10 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Solicitud de reserva), HU-05 (Panel de la clínica).

### HU-04 — Solicitud de reserva

**Como** veterinario **quiero** solicitud de reserva **para** reservar desde el carnet.

- **Datos sugeridos:** `reservas(mascota_id, fecha, estado)`
- **Pantalla:** Carnet web y bandeja
- **Caso borde:** Una fecha pasada no se puede pedir
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [x] **F3-T1** Datos (reservas(mascota_id, fecha, estado)) con migración y consultas (6 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Una fecha pasada no se puede pedir» (7.5 h)
- [x] **F3-T3** Pantalla (Carnet web y bandeja) (7.5 h)
- [x] **F3-T4** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4.5 h) — requiere servidor
- [x] **F3-T5** Estados vacíos, carga y errores con mensajes en español (3 h)
- [x] **F3-T6** Verificación manual de HU-04 en un teléfono y CHANGELOG (1.5 h) — hecho en el navegador; falta repetirlo en un teléfono físico

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando el dueño pide una fecha, entonces la clínica confirma o propone otra.
- [x] Caso borde: Una fecha pasada no se puede pedir.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Panel de la clínica

**Como** veterinario **quiero** panel de la clínica **para** planificar la semana.

- **Datos sugeridos:** `consulta de reservas y vacunas`
- **Pantalla:** Panel semanal
- **Caso borde:** Solo entra personal autorizado
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [x] **F3-T7** Datos (consulta de reservas y vacunas) con migración y consultas (6 h)
- [x] **F3-T8** Reglas en src/lib/ con pruebas, incluido el caso «Solo entra personal autorizado» (7.5 h)
- [x] **F3-T9** Pantalla (Panel semanal) (7.5 h)
- [x] **F3-T10** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4.5 h) — requiere servidor
- [x] **F3-T11** Estados vacíos, carga y errores con mensajes en español (3 h)
- [x] **F3-T12** Verificación manual de HU-05 en un teléfono y CHANGELOG (1.5 h) — hecho en el navegador; falta repetirlo en un teléfono físico

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando abro el panel, entonces veo reservas y dosis pendientes.
- [x] Caso borde: Solo entra personal autorizado.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-04: la clínica confirma o propone otra.
- [x] HU-05: veo reservas y dosis pendientes.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [x] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h) — decisión del usuario (APK, piloto o publicación)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h) — decisión del usuario (APK, piloto o publicación)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h) — decisión del usuario (APK, piloto o publicación)
- [ ] **F4-T6** Corregir los errores del piloto (18 h) — decisión del usuario (APK, piloto o publicación)
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h) — decisión del usuario (APK, piloto o publicación)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [x] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mueve la tarea al siguiente, no la saltes.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Fichas y carnet: datos (duenos(nombre, telefono), mascotas(dueno_id, especie), vacunas(mascota_id, nombre, fecha, lote)) con migración y consultas (3.5 h); `F2-T2` Fichas y carnet: reglas en src/lib/ con pruebas, incluido el caso «Dos mascotas pueden llamarse igual» (2.5 h).
- **Día 6:** `F2-T2` Fichas y carnet: reglas en src/lib/ con pruebas, incluido el caso «Dos mascotas pueden llamarse igual» (2 h); `F2-T3` Fichas y carnet: pantalla (Ficha y carnet compartible) (4 h).
- **Día 7:** `F2-T3` Fichas y carnet: pantalla (Ficha y carnet compartible) (2.5 h); `F2-T4` Fichas y carnet: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Fichas y carnet: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Fichas y carnet: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Calendario de dosis: datos (esquemas(especie, vacuna, intervalo_dias)) con migración y consultas (2.5 h); `F2-T7` Calendario de dosis: reglas en src/lib/ con pruebas, incluido el caso «El veterinario puede cambiar la fecha sugerida» (3 h).
- **Día 9:** `F2-T8` Calendario de dosis: pantalla (Próximas dosis y editor de esquema) (4 h); `F2-T9` Calendario de dosis: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T10` Calendario de dosis: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 10:** `F2-T11` Recordatorios: datos (vacunas(aviso_id)) con migración y consultas (2.5 h); `F2-T12` Recordatorios: reglas en src/lib/ con pruebas, incluido el caso «Aplicar la dosis cancela el aviso» (3 h); `F2-T13` Recordatorios: pantalla (Recordatorios del día) (0.5 h).
- **Día 11:** `F2-T13` Recordatorios: pantalla (Recordatorios del día) (3.5 h); `F2-T14` Recordatorios: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T15` Recordatorios: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Solicitud de reserva: datos (reservas(mascota_id, fecha, estado)) con migración y consultas (0.5 h).

### Fase 3 — Diferenciador
- **Día 12:** `F3-T1` Solicitud de reserva: datos (reservas(mascota_id, fecha, estado)) con migración y consultas (5.5 h); `F3-T2` Solicitud de reserva: reglas en src/lib/ con pruebas, incluido el caso «Una fecha pasada no se puede pedir» (0.5 h).
- **Día 13:** `F3-T2` Solicitud de reserva: reglas en src/lib/ con pruebas, incluido el caso «Una fecha pasada no se puede pedir» (6 h).
- **Día 14:** `F3-T2` Solicitud de reserva: reglas en src/lib/ con pruebas, incluido el caso «Una fecha pasada no se puede pedir» (1 h); `F3-T3` Solicitud de reserva: pantalla (Carnet web y bandeja) (5 h).
- **Día 15:** `F3-T3` Solicitud de reserva: pantalla (Carnet web y bandeja) (2.5 h); `F3-T4` Solicitud de reserva: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (3.5 h).
- **Día 16:** `F3-T4` Solicitud de reserva: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (1 h); `F3-T5` Solicitud de reserva: estados vacíos, carga y errores con mensajes en español (3 h); `F3-T6` Solicitud de reserva: verificación manual de HU-04 en un teléfono y CHANGELOG (1.5 h); `F3-T7` Panel de la clínica: datos (consulta de reservas y vacunas) con migración y consultas (0.5 h).
- **Día 17:** `F3-T7` Panel de la clínica: datos (consulta de reservas y vacunas) con migración y consultas (5.5 h); `F3-T8` Panel de la clínica: reglas en src/lib/ con pruebas, incluido el caso «Solo entra personal autorizado» (0.5 h).
- **Día 18:** `F3-T8` Panel de la clínica: reglas en src/lib/ con pruebas, incluido el caso «Solo entra personal autorizado» (6 h).
- **Día 19:** `F3-T8` Panel de la clínica: reglas en src/lib/ con pruebas, incluido el caso «Solo entra personal autorizado» (1 h); `F3-T9` Panel de la clínica: pantalla (Panel semanal) (5 h).
- **Día 20:** `F3-T9` Panel de la clínica: pantalla (Panel semanal) (2.5 h); `F3-T10` Panel de la clínica: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (3.5 h).
- **Día 21:** `F3-T10` Panel de la clínica: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (1 h); `F3-T11` Panel de la clínica: estados vacíos, carga y errores con mensajes en español (3 h); `F3-T12` Panel de la clínica: verificación manual de HU-05 en un teléfono y CHANGELOG (1.5 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Relee la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribe primero la prueba de la lógica, después el código.
3. Prueba en el teléfono antes del commit.
4. Cierra con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabas
- Más de 2 horas sin avanzar: reduce al caso mínimo y anota lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
