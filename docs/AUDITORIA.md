# Auditoría de VetCarnet (tercera vuelta)

> Revisión de código, capturas (412×915 y 820×1180, claro y oscuro) y flujos por rol antes de pasar a otras apps.
> La app es offline (SQLite en el teléfono, sin servidor): lo que dependa de un servidor o de un teléfono físico
> queda anotado como tal.

## 1. Hallazgos

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Pantalla | Sin tema oscuro (Preferencias decía «no disponible»). | Alta | Paleta `noche` en `tailwind.config.js`, variantes `dark:` en todas las pantallas, `useTema()` para estilos en línea y opción Claro / Oscuro / Sistema guardada. |
| 2 | Accesibilidad | «Texto más grande» solo agrandaba dos componentes (filas de mascota y opciones de hoja). | Alta | `Text` y `TextInput` propios (`src/components/ui/Texto.tsx`) que escalan toda la app; tres tamaños: Normal, Grande, Muy grande. |
| 3 | Rendimiento | Ninguna lista usaba tandas ni FlatList: con 1.000 mascotas se dibujaban 1.000 filas animadas (requisito de SPEC §8). | Alta | Listas por tandas de 40 con «Ver más» (`useTanda`, `VerMas`) en mascotas, tutores, turnos, recordatorios, historial y avisos. Probado con un respaldo de 1.000 mascotas. |
| 4 | Seguridad | Inicio de sesión y código de recuperación sin límite de intentos. | Alta | 5 errores seguidos → 5 minutos de espera por usuario (`src/lib/intentos.ts`), con aviso de intentos restantes. |
| 5 | Privacidad | Borrar un tutor dejaba su cuenta de acceso, sus reclamos y sus avisos (SPEC: «datos personales borrables»). | Media | `borrarTutor` borra reclamos y avisos en una transacción y `quitarAccesosDeFicha` quita su cuenta. |
| 6 | Flujos | Reclamo: el tutor veía «No encontramos este reclamo» mientras cargaba; el personal quedaba cargando para siempre con uno borrado; guardar o borrar no avisaba si fallaba. | Media | Estados separados (cargando / no existe / error) y avisos de error. |
| 7 | Validación | Se podía dar un reclamo por «Resuelto» sin escribir respuesta. | Media | `validarRespuesta`: para resolver hay que explicar qué se hizo. |
| 8 | Datos demo | La clínica demo no traía reclamos: la bandeja de reclamos, sus avisos y el seguimiento no se podían probar. | Media | 4 reclamos (recibidos, en revisión y resuelto) del tutor y de recepción, sembrados aparte para llegar también a bases demo ya creadas. |
| 9 | Pruebas | El respaldo solo se probaba con objetos en memoria; nunca con un archivo y una base real. | Media | Prueba con `node:sqlite`: exporta, escribe el JSON en disco, lo lee y lo restaura en una base limpia (queda idéntica); archivo dañado y falla a mitad de camino. En el navegador: descarga real, archivo elegido con el selector y restauración. |
| 10 | Contraste | El gris del texto (#64748B) daba 4,45:1 sobre el fondo de la app (AA pide 4,5); la hora de los avisos usaba #94A3B8 (2,5:1). | Media | Gris #5F6F86 (4,8:1) y hora con el gris normal; prueba de contraste de las dos paletas. |
| 11 | Docs | PLANNING con voseo («usá», «Cerrá», «saltees»); PANTALLAS con las rutas de la plantilla vieja; PLAN, PLANNING, PROPUESTA y PRUEBAS sin marcar lo hecho. | Baja | Docs al día y marcados (ver la tabla de cumplimiento). |
| 12 | Navegación | La campana reemplazó el acceso directo a Recordatorios en la cabecera del Inicio. | Baja | Decisión: queda la campana (reúne dosis por vencer, turnos y reclamos). Recordatorios sigue a un toque desde «Avisar a los tutores», las pastillas «Vencidas» y «7 días» del Inicio y Ajustes › Clínica. |
| 13 | Error conocido de JornalCheck | `SQLiteProvider` con `onInit` cambiante reabre la base y vuelve al Inicio. | — | No aplica: `onInit={migrarBaseDeDatos}` es una función del módulo y `databaseName` es fijo por sesión. Probado cambiando tema y tamaño de texto en Preferencias: la pantalla no se mueve. |
| 14 | Accesibilidad | Todo lo tocable revisado: `accessibilityRole`/`accessibilityLabel` presentes; botones de 44 px o más (los de la cabecera, 44). | — | Sin cambios. |
| 15 | Consistencia | Sin emojis (íconos vectoriales), textos en tú, estilos con `className`; `StyleSheet` solo para sombras y valores calculados. | — | Sin cambios. |

Total: 12 hallazgos con arreglo (4 altos, 6 medios, 2 bajos) y 3 revisiones sin problemas.

## 2. Cumplimiento de documentos

Estados: **hecho** (ya estaba), **hecho ahora** (en esta vuelta), **requiere teléfono** (verificación en un
Android físico), **requiere servidor** (otro equipo o servicio externo), **decisión del usuario** (piloto,
precio, publicación).

### SPEC.md

| Ítem | Estado | Dónde |
|---|---|---|
| Alcance: lista, alta, detalle | hecho | `app/(app)/(tabs)/mascotas.tsx`, `mascota-form.tsx`, `mascota/[id].tsx` |
| Alcance 1.0: editar y borrar registros | hecho | formularios con `id`; borrar con diálogo en ficha, tutor, dosis, visita, turno, reclamo |
| Alcance 1.0: fichas y carnet | hecho | `mascota/[id].tsx`, `carnet/[id].tsx`, `src/lib/carnetPdf.ts` |
| Alcance 1.0: calendario de dosis | hecho | `aplicar-dosis.tsx`, `esquemas.tsx`, `(tabs)/agenda.tsx`, `src/lib/carnet.ts` |
| Alcance 1.0: recordatorios | hecho | `recordatorios.tsx`, `src/lib/notificaciones.ts` |
| Alcance 1.0: solicitud de reserva | hecho (en el teléfono de la clínica) / requiere servidor para otro teléfono | `reserva-nueva.tsx`, `reservas.tsx`, `reserva/[id].tsx` |
| Alcance 1.0: panel de la clínica | hecho (local) / requiere servidor para otro teléfono | `panel.tsx`, `src/lib/panel.ts` |
| Alcance 1.0: respaldo y restauración | hecho | `respaldo.tsx`, `src/db/respaldo.ts`; prueba `src/db/__tests__/respaldo-archivo.test.ts` |
| RB-01 campos obligatorios | hecho | `src/lib/validacion.ts` (pruebas `validacion.test.ts`) |
| RB-02 montos ≥ 0 en Bs | hecho | `validarVisita` en `src/lib/validacion.ts` |
| RB-03 fechas ISO y formato local | hecho | `src/lib/fechas.ts` (pruebas `fechas.test.ts`) |
| RB-04 confirmación al borrar | hecho | `useDialogos().confirmar` en cada borrado |
| RB-05 totales calculados | hecho | `totalVisitas` en `src/db/visitas.ts` |
| RP-01 nombres repetidos permitidos con aviso | hecho | `mascota-form.tsx`; prueba `carnet.test.ts` |
| RP-02 cambiar la fecha sugerida | hecho | `aplicar-dosis.tsx` («Usar sugerida»); prueba `carnet.test.ts` |
| RP-03 aplicar cancela el aviso | hecho | `src/db/dosis.ts` (`cumplida`, `cancelarAviso`); prueba `carnet.test.ts` |
| RP-04 fecha pasada no se pide | hecho | `src/lib/reservas.ts`; prueba `reservas.test.ts` |
| RP-05 solo personal autorizado | hecho | `src/lib/roles.ts`, `Restringido`; prueba `panel.test.ts` |
| HU-01 a HU-05: flujo, borde, persistencia, validación | hecho | ver §4 de SPEC (marcados) y pruebas de `src/lib/__tests__` |
| §7 Base vacía en el primer uso | hecho | cuenta «nueva»: estados vacíos con acción |
| §7 Nombres repetidos, textos largos, caracteres especiales | hecho | `numberOfLines` en filas, RP-01, consultas con parámetros |
| §7 Permiso denegado | hecho | avisos (`recordatorios.tsx`), cámara (`src/lib/foto.ts` devuelve `sin-permiso`) con alternativa manual |
| §7 La app se cierra en medio de un guardado | hecho | escrituras de varias tablas en transacción (`restaurarBase`, `borrarTutor`, demo) |
| §7 Cambio de fecha o zona horaria | hecho | fechas locales sin hora (`hoyISO`, `sumarDias`) |
| §8 Uso sin conexión | hecho | SQLite local; nada usa red |
| §8 Textos en español | hecho | todo en español, en tú |
| §8 Listas fluidas con 1.000 registros | hecho ahora | `useTanda`; prueba `listas.test.ts`; respaldo de 1.000 mascotas en el navegador |
| §8 Botones de 44 puntos y buen contraste | hecho ahora | contraste del gris corregido; prueba `src/ui/__tests__/tema.test.ts` |
| §8 Datos personales mínimos y borrables | hecho ahora | `borrarTutor` + `quitarAccesosDeFicha`; prueba `src/db/__tests__/mascotas.test.ts` |
| §8 Capacidad react-native-svg «captura de firma» | no aplica | la propuesta no tiene firma; `react-native-svg` se usa en los gráficos |
| §10 Todas las historias aceptadas | hecho ahora | los 20 criterios de HU-01 a HU-05 verificados en el navegador y con pruebas |
| §10 tsc y npm test sin errores | hecho | `npm run typecheck`, `npm test` |
| §10 APK probado en teléfono limpio y modo avión | requiere teléfono | el APK lo genera el usuario (`npm run build:apk`) |
| §10 Respaldo y restauración probados | hecho ahora | prueba con archivo y SQLite reales + flujo del navegador con archivo elegido |
| §10 Piloto de dos semanas | decisión del usuario | requiere clientes reales |

### PROPUESTA.md

| Ítem | Estado | Dónde |
|---|---|---|
| HU-01 a HU-05 (criterio principal y caso borde) | hecho | mismo detalle que SPEC |
| §7 Montos en bolivianos | hecho | `formatearMonto` en `src/lib/format.ts` |
| §7 Acciones destructivas con confirmación | hecho | diálogos propios |
| §7 Listas con 1.000 registros | hecho ahora | tandas de 40 |
| §8 Servidor: decisión anotada | decisión del usuario | sin servidor en esta versión: todo funciona en el teléfono de la clínica (ver ESTADO.md, «Límites honestos») |
| §9 Privacidad: datos mínimos y borrables | hecho ahora | borrado completo del tutor |
| §11 Criterios para lanzar | ver SPEC §10 | |

### ROADMAP.md, PLANNING.md, BACKLOG.md y PLAN.md

| Ítem | Estado | Dónde |
|---|---|---|
| F1-T1 Instalar y abrir en Expo Go | hecho (web) / requiere teléfono para Expo Go | `npm run web` |
| F1-T2 Probar alta, lista y detalle sin conexión | hecho | la app no usa red; flujos probados en el navegador |
| F1-T3 La base se crea y migra sola | hecho | `src/db/index.ts` (cola por base, `user_version`); prueba con base limpia en `respaldo-archivo.test.ts` |
| F1-T4 Editar con el mismo formulario | hecho | `mascota-form`, `tutor-form`, `visita-form`, `aplicar-dosis` con `id` |
| F1-T5 Borrar con confirmación y en cascada | hecho | claves foráneas `ON DELETE CASCADE` |
| F1-T6 Pruebas de edición y borrado | hecho ahora | `src/db/__tests__/mascotas.test.ts`, `respaldo-archivo.test.ts` |
| F1-T7 ESTADO y CHANGELOG | hecho ahora | `docs/ESTADO.md`, `CHANGELOG.md` |
| F2-T1 … F2-T4, F2-T6 … F2-T9, F2-T11 … F2-T14 | hecho | datos en `src/db/schema.ts`, reglas en `src/lib/` con pruebas, pantallas y estados vacíos/carga/error |
| F2-T5, F2-T10, F2-T15 Verificación manual en un teléfono | hecho en el navegador / requiere teléfono para avisos, PDF y cámara reales | |
| F3-T1 … F3-T3, F3-T5, F3-T7 … F3-T9, F3-T11 | hecho | turnos y panel |
| F3-T4, F3-T10 Servidor (endpoint, enlace seguro, reintentos) | requiere servidor | fuera del alcance offline; los turnos y el panel funcionan en el teléfono de la clínica |
| F3-T6, F3-T12 Verificación manual en un teléfono | hecho en el navegador / requiere teléfono | |
| F4-T1 Datos de ejemplo y guía de uso | hecho | `src/db/demo.ts` (ahora con reclamos), `docs/CREDENCIALES.md`, pantalla Ayuda |
| F4-T2 Respaldo y restauración | hecho | ver SPEC |
| F4-T3 Generar el APK | decisión del usuario | `npm run build:apk` (EAS local); lo genera el usuario |
| F4-T4 … F4-T6 Piloto, seguimiento y correcciones | decisión del usuario | requiere clientes |
| F4-T7 Íconos, nombre, textos y capturas | hecho | `assets/`, `docs/capturas/`, README |
| F4-T8 Release v1.0.0 y precio | decisión del usuario | |
| PLAN «Fase 0: entrevistas» | decisión del usuario | requiere entrevistas reales |
| ROADMAP «Después de la 1.0» (iOS, nube, varios usuarios) | fuera de la 1.0 | «Varios usuarios con permisos» ya existe en local (veterinario, recepción, tutor) |

### PANTALLAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| Encabezado con título y volver | hecho | `EncabezadoApp` |
| Botón principal abajo | hecho | `Pantalla` con `pie` en formularios |
| Estados cargando, vacío y error con «Reintentar» | hecho | `Cargando`/`EsqueletoLista`, `Aviso` con acción |
| Confirmación antes de borrar | hecho | `useDialogos().confirmar` |
| HU-01 … HU-05: pantallas y estados (éxito, error, regla incumplida) | hecho | rutas reales listadas en PANTALLAS.md |
| Estado «Sin conexión» de HU-04 y HU-05 | no aplica sin servidor | nada se envía por internet: no hay cola que reintentar |

### PRUEBAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| Unitarias, tipos y datos | hecho | `npm test` (19 suites, 92 pruebas), `npm run typecheck` |
| CB-01 … CB-05 | hecho | base nueva («nueva»), validaciones, persistencia SQLite, total de visitas |
| CP-01 … CP-05 (a, b, c) | hecho | pruebas de `src/lib/__tests__` y flujos del navegador |
| CP-0xd Modo avión / sin conexión | hecho (sin red por diseño) / requiere teléfono para modo avión real | |
| Denegar cada permiso | hecho en código / requiere teléfono para probarlo | |
| 1.000 registros | hecho ahora | `listas.test.ts` y respaldo de 1.000 mascotas |
| Actualizar desde la versión anterior | hecho | migraciones idempotentes; respaldo v1 se restaura (`respaldo.test.ts`) |
| Todos los casos en un Android real | requiere teléfono | |
| Respaldo y restauración probados | hecho ahora | |
| Textos revisados | hecho ahora | tuteo y sin emojis |

### PLAN-CRUCEPASS.md

Todas las casillas ya estaban hechas; en esta vuelta se suman tema oscuro, tamaño de texto, tandas y límite de intentos.

### Brief de esta vuelta

| Ítem | Estado | Dónde |
|---|---|---|
| Tema oscuro Claro / Oscuro / Sistema guardado | hecho ahora | `src/ui/tema.ts`, `preferencias.tsx`, `app/_layout.tsx` |
| Tamaño de texto en toda la app | hecho ahora | `src/components/ui/Texto.tsx` |
| Reclamos de demostración en varios estados | hecho ahora | `RECLAMOS_DEMO` |
| Flujo completo de un reclamo (enviado y respondido) | hecho ahora | probado en el navegador: tutor escribe, veterinaria responde, tutor ve la respuesta y el aviso |
| Campana vs. Recordatorios | decidido | hallazgo 12 |
| Elegir archivo con expo-document-picker | hecho | `src/lib/archivos.ts` y `archivos.web.ts` |
