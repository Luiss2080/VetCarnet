# Estado del código

## Ya funciona (sin internet, en el teléfono)
- **Cuentas locales** con contraseña cifrada (SHA-256 + sal): registro de clínica, código de recuperación,
  cambio de contraseña, accesos de recepción y de tutores (`src/db/cuentas.ts`). Cuentas de prueba en
  [CREDENCIALES.md](CREDENCIALES.md).
- **Roles**: veterinario/a titular (todo), recepción (sin esquemas, equipo, datos de la clínica, respaldo ni
  borrado) y tutor/a (solo sus mascotas; pide turnos). Pantallas de personal protegidas (RP-05).
- **Mascotas y tutores**: alta, edición y borrado; especie con catálogo de imágenes; aviso de nombre repetido (RP-01).
- **Carnet**: aplicar dosis con próxima fecha sugerida por esquema y editable (HU-02, RP-02); la aplicación
  nueva cumple las anteriores y cancela su aviso (RP-03); carnet en PDF y por WhatsApp.
- **Recordatorios**: vencidas, hoy y próximos 7/14/30 días; WhatsApp con plantilla; avisos locales a las 9:00
  del día anterior (`expo-notifications`, solo teléfono).
- **Turnos**: el tutor pide fecha y franja (nunca en el pasado, RP-04); la clínica confirma, propone otra fecha
  o rechaza; el tutor acepta la propuesta.
- **Agenda y panel semanal** (HU-05) con totales y carga por día.
- **Esquemas de dosis** por especie, **datos de la clínica**, **respaldo** JSON/CSV y restauración.

## Segunda pasada (nivel CrucePass)
- **Avisos dentro de la app** (`notificaciones`): dosis por vencer o vencidas, turnos nuevos o respondidos y
  reclamos; leídos y sin leer, «Marcar todo», deslizar para ocultar con «Deshacer», contador en la campana del inicio.
- **Estadísticas** con gráficos SVG animados (anillo de cumplimiento, dona de turnos, barras por especie y por mes),
  período elegible en una hoja y compartir el resumen.
- **Historial clínico** con buscador, chips por tipo, orden, agrupado por fecha y compartir.
- **Favoritas**: estrella en la ficha y en la lista, bloque en el inicio y filtro en Mascotas.
- **Ayuda**: preguntas frecuentes en acordeón por rol, contacto con la clínica y **reclamos** con seguimiento
  en 3 pasos (abierto, en revisión, resuelto); el personal responde desde el detalle.
- **Perfil** (foto desde galería o cámara, nombre), **Preferencias** (avisos, días del recordatorio, tema,
  tamaño del texto, reducir animaciones), **Acerca de** con versión, términos y privacidad.
- **Bienvenida guiada** de 3 pasos con imágenes, puntos y «Saltar» (solo la primera vez).
- **Opciones**: hojas de acciones, deslizar filas, ordenar y filtrar, mantener pulsado en la lista, diálogos
  propios y «Deshacer» en el aviso flotante.
- **Animaciones**: entrada escalonada, escala al pulsar, contadores, esqueletos con brillo, resorte en la hoja
  inferior y en la pestaña activa, gráficos que crecen. Todas respetan «reducir movimiento».
- **Tableta**: contenido centrado con ancho máximo, rejillas de 2 a 3 columnas, formularios en 2 columnas,
  hojas y diálogos con ancho máximo y barra inferior centrada (probado a 412×915 y 820×1180).
- **Estilos con Tailwind** (NativeWind 4): las pantallas y componentes usan `className`; `StyleSheet` queda solo
  para sombras, transformaciones y valores calculados.
- **Migración 3** idempotente (columna `foto`, tablas `avisos`, `favoritos`, `reclamos`) y sin carreras: cola por
  base y `user_version` releído dentro de la transacción.

## Tercera vuelta (auditoría)
Ver [AUDITORIA.md](AUDITORIA.md): 12 hallazgos arreglados y la tabla de cumplimiento de todos los documentos.
- **Tema oscuro** real (paleta `noche`, variantes `dark:`, `useTema()`), con Claro / Oscuro / Sistema guardado.
- **Tamaño del texto** en toda la app: Normal, Grande y Muy grande (`src/components/ui/Texto.tsx`).
- **Listas largas** por tandas de 40 con «Ver más» (probado con 1.000 mascotas).
- **Límite de intentos**: 5 errores al entrar o con el código de recuperación → 5 minutos de espera.
- **Borrar un tutor** quita también sus reclamos, sus avisos y su acceso a la app.
- **Reclamos de demostración** en los tres estados; flujo completo probado (el tutor escribe, la clínica responde).
- **Respaldo** probado con un archivo y una base SQLite reales, y en el navegador eligiendo el archivo.

## Límites honestos
- Todo vive en el teléfono: el tutor ve su carnet y pide turnos **entrando en el mismo teléfono de la clínica**
  (o con un respaldo restaurado). Sincronizar entre teléfonos requiere un servidor, que no está en este alcance.
- Falta probar en un teléfono real (avisos, PDF, cámara y compartir); en el navegador de pruebas se reemplazan.
- Solo en español. Los reclamos y avisos son locales: no llegan a otro teléfono.

## Cómo empezar
```bash
npm install
npx expo start          # teléfono con Expo Go
npm run web             # vista de pruebas en http://localhost:8087
```
