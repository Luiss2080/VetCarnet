# Pantallas — VetCarnet

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/fichas-y-carnet.tsx  (HU-01, propuesta)
├── app/calendario-dosis.tsx  (HU-02, propuesta)
├── app/recordatorios.tsx  (HU-03, propuesta)
├── app/solicitud-reserva.tsx  (HU-04, propuesta)
└── app/panel-clinica.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Fichas y carnet — `app/fichas-y-carnet.tsx`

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

### HU-02 Calendario de dosis — `app/calendario-dosis.tsx`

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

### HU-03 Recordatorios — `app/recordatorios.tsx`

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

### HU-04 Solicitud de reserva — `app/solicitud-reserva.tsx`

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
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-05 Panel de la clínica — `app/panel-clinica.tsx`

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
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

