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

## Límites honestos
- Todo vive en el teléfono: el tutor ve su carnet y pide turnos **entrando en el mismo teléfono de la clínica**
  (o con un respaldo restaurado). Sincronizar entre teléfonos requiere un servidor, que no está en este alcance.
- Falta probar en un teléfono real (avisos, PDF y compartir); en el navegador de pruebas se reemplazan.

## Cómo empezar
```bash
npm install
npx expo start          # teléfono con Expo Go
npm run web             # vista de pruebas en http://localhost:8087
```
