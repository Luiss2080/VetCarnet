# Plan: VetCarnet con la calidad de CrucePass

> Lista completa de pantallas y funciones para que VetCarnet quede completa, funcional y con la fórmula visual
> de CrucePass. Se marca cada punto al terminarlo.

## Diagnóstico (antes)

- Plantilla base genérica de 3 pantallas (`index`, `nuevo`, `detalle/[id]`) manejadas por `src/config.ts`:
  lista de texto plano, formulario de campos sueltos y detalle con secciones genéricas.
- Sin login, sin roles, sin imágenes, sin estilo de marca (barra nativa, campos rectangulares, `Alert`).
- No se puede editar ni borrar; no hay lote, esquemas, recordatorios, reservas, panel, carnet PDF ni respaldo.
- No abre en el navegador (faltan `react-native-web`, el `.wasm` de SQLite y las cabeceras COOP/COEP).

## Roles

| Rol | Quién | Puede |
|---|---|---|
| **Veterinario/a** (titular) | Dueño de la clínica | Todo: mascotas, tutores, dosis, consultas, esquemas, recordatorios, bandeja de reservas, panel semanal, equipo, datos de la clínica, respaldo. |
| **Recepción** | Asistente de la clínica | Mascotas, tutores, dosis, consultas, recordatorios, reservas y panel. No edita esquemas, equipo, datos de la clínica ni respaldo. |
| **Tutor/a** (dueño de mascotas) | Cliente de la clínica | Solo sus mascotas: carnet, compartir PDF, próximas dosis y pedir turno (RP-04). No ve el panel (RP-05). |

Cada clínica tiene su propia base SQLite; recepción y tutores trabajan sobre la base de su clínica (el tutor
filtrado por su ficha de tutor). Las cuentas viven en `vetcarnet-cuentas.db` con contraseña SHA-256 + sal.

## Pantallas

### Acceso
- [ ] `login` — cabecera ilustrada, hoja con usuario/contraseña, Recordarme, ¿Olvidaste tu contraseña?, fila
      «Acceso rápido de prueba» (`CuentasDemo`, solo `__DEV__`), botón con degradado, pie con ola.
- [ ] `registro` — crear clínica (veterinario titular) con código de recuperación.
- [ ] `recuperar` — nueva contraseña con el código de recuperación (sin servidor).

### Pestañas
- [ ] Inicio — saludo, tarjeta resumen (vencidas, hoy, próximos 7 días, turnos pendientes), accesos rápidos,
      «Para hoy» y últimas aplicaciones. Para el tutor: sus mascotas y su próxima dosis.
- [ ] Mascotas — buscador, chips por especie con imagen, lista con foto de especie, estado del carnet
      (al día / por vencer / vencida). Tutor: solo las suyas.
- [ ] Botón central — «Aplicar dosis» (clínica) o «Pedir turno» (tutor).
- [ ] Agenda — calendario de dosis por semana con días marcados, lista del día elegido y turnos.
- [ ] Ajustes — perfil, clínica, equipo, esquemas, respaldo, cambiar contraseña, cerrar sesión.

### Fichas y carnet (HU-01)
- [ ] `mascota/[id]` — ficha (especie, raza, sexo, nacimiento y edad, peso, color, tutor con WhatsApp y
      llamada), carnet de vacunas con fechas y lotes, desparasitaciones, visitas, total en consultas,
      acciones (aplicar dosis, nueva visita, carnet, pedir turno, editar, borrar con diálogo).
- [ ] `mascota-form` — alta y edición: tutor existente o nuevo, especie con catálogo de imágenes, sexo, raza,
      nacimiento, peso, color, notas. Aviso RP-01 si ya hay otra mascota con el mismo nombre (se permite).
- [ ] `carnet/[id]` — carnet compartible (tarjeta con marca) y PDF con expo-print + expo-sharing.
- [ ] `tutores` y `tutor/[id]` — lista con buscador, ficha con sus mascotas, editar y borrar; `tutor-form`.

### Calendario de dosis (HU-02)
- [ ] `aplicar-dosis` — mascota, tipo (vacuna, desparasitación interna/externa, otro) con catálogo, producto,
      lote, fecha, próxima dosis sugerida por el esquema y editable (RP-02), peso y nota.
- [ ] `dosis/[id]` — detalle, editar y borrar de una aplicación.
- [ ] `esquemas` — editor de esquemas por especie (vacuna, tipo, intervalo en días): alta, edición, borrado.

### Recordatorios (HU-03)
- [ ] `recordatorios` — vencidas, hoy y próximos días; WhatsApp al tutor con plantilla, «Avisado» y posponer.
      Avisos locales con expo-notifications (en teléfono). Aplicar la dosis cancela el aviso (RP-03).

### Solicitud de reserva (HU-04)
- [ ] `reserva-nueva` — el tutor (o recepción) pide fecha y franja para una mascota; nunca en el pasado (RP-04).
- [ ] `reservas` — bandeja: pendientes, confirmadas, propuestas y cerradas; confirmar, proponer otra fecha,
      rechazar; el tutor acepta o rechaza la propuesta.

### Panel de la clínica (HU-05)
- [ ] `panel` — semana con turnos y dosis por día, totales, navegación de semanas; solo personal (RP-05).

### Cuenta y clínica
- [ ] `clinica` — nombre, teléfono, dirección y plantilla del mensaje (usados en el carnet y WhatsApp).
- [ ] `equipo` — recepción y accesos de tutores: crear, restablecer contraseña y quitar.
- [ ] `respaldo` — exportar la base a JSON (compartir/descargar) y CSV; restaurar desde un archivo.
- [ ] `cambiar-clave`.

## Base técnica
- [ ] Kit de UI en `src/components/ui/` copiado de AlquiLibre/FlashPay y adaptado al cian #06B6D4.
- [ ] Catálogo central `src/ui/imagenes.ts` e imágenes de docs/IMAGENES-CODEX.md.
- [ ] Migraciones: lote, tipo, aviso, peso/sexo/color/notas, esquemas, reservas, ajustes, índices.
- [ ] SQLite real en web (wasm + COOP/COEP en `metro.config.js`).
- [ ] Datos de demostración y docs/CREDENCIALES.md.
- [ ] Pruebas unitarias de dosis/esquemas, estados del carnet, reservas, panel, cuentas y validaciones.
