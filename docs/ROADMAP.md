# Roadmap de VetCarnet

> La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.

## Progreso

| Fase | Estado |
|---|---|
| 1. Completar la base | Hecha: alta, edición, borrado con confirmación, migraciones limpias y pruebas. |
| 2. Núcleo de la propuesta | Hecha: fichas y carnet (HU-01), calendario de dosis (HU-02) y recordatorios (HU-03). |
| 3. Diferenciador | Hecha sin servidor: turnos (HU-04) y panel (HU-05) funcionan en el teléfono de la clínica. Falta el servidor para usarlos desde otro teléfono. |
| 4. Piloto y lanzamiento | Datos de ejemplo, respaldo (probado con archivo real), íconos y capturas listos. Faltan APK en un teléfono, piloto y publicación (decisiones del usuario). |

Además: avisos dentro de la app, estadísticas, historial, favoritas, ayuda con reclamos, perfil, preferencias,
bienvenida guiada, diseño para tableta, estilos con Tailwind, tema oscuro, tamaño de texto y listas de 1.000 registros
(ver [ESTADO.md](ESTADO.md) y [AUDITORIA.md](AUDITORIA.md)). Falta probar en un teléfono real.

## Resumen
- **Objetivo:** La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.
- **Usuario:** Veterinarias.
- **Duración estimada:** 33 días (42 tareas, ~197.5 horas).
- **Servidor:** necesario para Solicitud de reserva, Panel de la clínica.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 7 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 10 | 5 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando abro una mascota, veo su carnet con fechas y lotes; cuando registro una dosis, se calcula la próxima; cuando se acerca una dosis, recibo el aviso y escribo al dueño.

### Hito 3 — Diferenciador
**Demo:** Cuando el dueño pide una fecha, la clínica confirma o propone otra; cuando abro el panel, veo reservas y dosis pendientes.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Fichas y carnet; HU-02 Calendario de dosis; HU-03 Recordatorios.
- **Depende de:** fase 1.
- **Duración:** 7 días, 41.5 horas.
- **Entregables:**
  - Fichas y carnet: Ficha y carnet compartible
  - Calendario de dosis: Próximas dosis y editor de esquema
  - Recordatorios: Recordatorios del día
- **Criterio de salida:**
  - HU-01: veo su carnet con fechas y lotes.
  - HU-02: se calcula la próxima.
  - HU-03: recibo el aviso y escribo al dueño.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Solicitud de reserva; HU-05 Panel de la clínica.
- **Depende de:** fase 2.
- **Duración:** 10 días, 60 horas.
- **Entregables:**
  - Solicitud de reserva: Carnet web y bandeja
  - Panel de la clínica: Panel semanal
- **Criterio de salida:**
  - HU-04: la clínica confirma o propone otra.
  - HU-05: veo reservas y dosis pendientes.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
