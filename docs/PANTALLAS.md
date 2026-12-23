# Pantallas — VetCarnet

## Mapa de navegación
Rutas reales (Expo Router). Las de la plantilla original (`app/index.tsx`, `app/nuevo.tsx`, `app/detalle/[id].tsx`)
se reemplazaron por estas.
```
login · registro · recuperar · bienvenida
(app)/(tabs)
├── index            Inicio (resumen, accesos, turnos de hoy; vista propia del tutor)
├── mascotas         Lista principal con buscador, filtros y tandas de 40
├── agenda           Calendario de dosis por semana (HU-02)
└── ajustes          Cuenta, clínica, equipo, respaldo
(app)
├── mascota/[id]     Ficha y carnet (HU-01)        ├── mascota-form   Alta y edición
├── carnet/[id]      Carnet compartible y PDF      ├── tutores · tutor/[id] · tutor-form
├── aplicar-dosis    Registrar dosis (HU-02)       ├── dosis/[id] · visita-form
├── esquemas         Editor de esquema (HU-02)     ├── recordatorios  Recordatorios del día (HU-03)
├── reserva-nueva    Pedir turno (HU-04)           ├── reservas · reserva/[id]  Bandeja (HU-04)
├── panel            Panel semanal (HU-05)         ├── estadisticas · historial · favoritos
├── notificaciones   Avisos de la campana          ├── ayuda · reclamos · reclamo-nuevo · reclamo/[id]
└── perfil · preferencias (tema y tamaño del texto) · acerca · clinica · equipo · respaldo · cambiar-clave
```

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas de la base (hechas)

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Hecho:** editar, borrar y buscar (`(tabs)/mascotas.tsx`, `mascota-form.tsx`, `mascota/[id].tsx`).

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Hecho:** editar, borrar y buscar (`(tabs)/mascotas.tsx`, `mascota-form.tsx`, `mascota/[id].tsx`).

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Hecho:** editar, borrar y buscar (`(tabs)/mascotas.tsx`, `mascota-form.tsx`, `mascota/[id].tsx`).

## Pantallas de la propuesta

### HU-01 Fichas y carnet — `app/(app)/mascota/[id].tsx` y `carnet/[id].tsx` (hecha)

**Qué muestra:** Ficha y carnet compartible.

**Objetivo:** ver las vacunas de cada mascota.

```
┌──────────────────────────────┐
│ ← Fichas y carnet            │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro una mascota → veo su carnet con fechas y lotes.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Dos mascotas pueden llamarse igual.» |

### HU-02 Calendario de dosis — `aplicar-dosis.tsx`, `esquemas.tsx`, `(tabs)/agenda.tsx` (hecha)

**Qué muestra:** Próximas dosis y editor de esquema.

**Objetivo:** saber cuándo toca.

```
┌──────────────────────────────┐
│ ← Calendario de dosis        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro una dosis → se calcula la próxima.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «El veterinario puede cambiar la fecha sugerida.» |

### HU-03 Recordatorios — `app/(app)/recordatorios.tsx` (hecha)

**Qué muestra:** Recordatorios del día.

**Objetivo:** que no se pasen las dosis.

```
┌──────────────────────────────┐
│ ← Recordatorios              │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** se acerca una dosis → recibo el aviso y escribo al dueño.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Aplicar la dosis cancela el aviso.» |

### HU-04 Solicitud de reserva — `reserva-nueva.tsx`, `reservas.tsx`, `reserva/[id].tsx` (hecha)

**Qué muestra:** Carnet web y bandeja.

**Objetivo:** reservar desde el carnet.

```
┌──────────────────────────────┐
│ ← Solicitud de reserva       │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** el dueño pide una fecha → la clínica confirma o propone otra.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Una fecha pasada no se puede pedir.» |
| Sin conexión | No aplica en la 1.0: sin servidor, todo se guarda en el teléfono y no hay envíos pendientes. |

### HU-05 Panel de la clínica — `app/(app)/panel.tsx` (hecha)

**Qué muestra:** Panel semanal.

**Objetivo:** planificar la semana.

```
┌──────────────────────────────┐
│ ← Panel de la clínica        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro el panel → veo reservas y dosis pendientes.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Solo entra personal autorizado.» |
| Sin conexión | No aplica en la 1.0: sin servidor, todo se guarda en el teléfono y no hay envíos pendientes. |


## Tema y texto
Todas las pantallas tienen tema claro y oscuro (Preferencias: Claro / Oscuro / Sistema) y respetan el tamaño de
texto elegido (Normal, Grande, Muy grande). Probadas a 412×915 y 820×1180.
