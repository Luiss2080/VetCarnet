# Backlog de issues — VetCarnet

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 7 | 15 | 41.5 |
| Fase 3 — Diferenciador | 10 | 12 | 60 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **42 tareas**, ~197.5 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

> **Estado:** fases 1 a 3 hechas, salvo las tareas de servidor (`F3-T4`, `F3-T10`) y las verificaciones en un
> teléfono real (`F2-T5`, `F2-T10`, `F2-T15`, `F3-T6`, `F3-T12`). De la fase 4 están hechas `F4-T1` (datos de
> ejemplo, ahora con reclamos), `F4-T2` (respaldo y restauración, probado con archivo real) y `F4-T7` (íconos, textos y
> capturas); el resto (APK, piloto, release) depende del usuario. Detalle en [AUDITORIA.md](AUDITORIA.md).

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Fichas y carnet: datos (duenos(nombre, telefono), mascotas(dueno_id, especie), vacunas(mascota_id, nombre, fecha, lote)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | Fichas y carnet: reglas en src/lib/ con pruebas, incluido el caso «Dos mascotas pueden llamarse igual» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | Fichas y carnet: pantalla (Ficha y carnet compartible) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | Fichas y carnet: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | Fichas y carnet: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | Calendario de dosis: datos (esquemas(especie, vacuna, intervalo_dias)) con migración y consultas | HU-02 | datos | Alta | 2.5 |
| `F2-T7` | Calendario de dosis: reglas en src/lib/ con pruebas, incluido el caso «El veterinario puede cambiar la fecha sugerida» | HU-02 | lógica | Alta | 3 |
| `F2-T8` | Calendario de dosis: pantalla (Próximas dosis y editor de esquema) | HU-02 | ui | Alta | 4 |
| `F2-T9` | Calendario de dosis: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 1 |
| `F2-T10` | Calendario de dosis: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 1 |
| `F2-T11` | Recordatorios: datos (vacunas(aviso_id)) con migración y consultas | HU-03 | datos | Alta | 2.5 |
| `F2-T12` | Recordatorios: reglas en src/lib/ con pruebas, incluido el caso «Aplicar la dosis cancela el aviso» | HU-03 | lógica | Alta | 3 |
| `F2-T13` | Recordatorios: pantalla (Recordatorios del día) | HU-03 | ui | Alta | 4 |
| `F2-T14` | Recordatorios: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 1 |
| `F2-T15` | Recordatorios: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Solicitud de reserva: datos (reservas(mascota_id, fecha, estado)) con migración y consultas | HU-04 | datos | Alta | 6 |
| `F3-T2` | Solicitud de reserva: reglas en src/lib/ con pruebas, incluido el caso «Una fecha pasada no se puede pedir» | HU-04 | lógica | Alta | 7.5 |
| `F3-T3` | Solicitud de reserva: pantalla (Carnet web y bandeja) | HU-04 | ui | Alta | 7.5 |
| `F3-T4` | Solicitud de reserva: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) | HU-04 | integración | Alta | 4.5 |
| `F3-T5` | Solicitud de reserva: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 3 |
| `F3-T6` | Solicitud de reserva: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 1.5 |
| `F3-T7` | Panel de la clínica: datos (consulta de reservas y vacunas) con migración y consultas | HU-05 | datos | Alta | 6 |
| `F3-T8` | Panel de la clínica: reglas en src/lib/ con pruebas, incluido el caso «Solo entra personal autorizado» | HU-05 | lógica | Alta | 7.5 |
| `F3-T9` | Panel de la clínica: pantalla (Panel semanal) | HU-05 | ui | Alta | 7.5 |
| `F3-T10` | Panel de la clínica: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) | HU-05 | integración | Alta | 4.5 |
| `F3-T11` | Panel de la clínica: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 3 |
| `F3-T12` | Panel de la clínica: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 1.5 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Fichas y carnet | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Calendario de dosis | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Recordatorios | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Solicitud de reserva | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5, F3-T6 |
| HU-05 | Panel de la clínica | F3-T7, F3-T8, F3-T9, F3-T10, F3-T11, F3-T12 |
