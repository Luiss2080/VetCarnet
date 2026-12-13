# VetCarnet: propuesta comercial

**Propuesta de valor:** La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.

**Cliente objetivo:** Veterinarias.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Fichas y carnet
- [ ] Cada mascota muestra sus vacunas aplicadas.

### P-02 Calendario de dosis
- [ ] La próxima dosis se calcula desde la última.

### P-03 Recordatorios
- [ ] Recibo el aviso antes de la dosis.

### P-04 Solicitud de reserva
- [ ] El dueño pide fecha y la clínica la confirma.
- Requiere servidor.

### P-05 Panel de la clínica
- [ ] La clínica ve reservas y dosis de la semana.
- Requiere servidor.

## Servidor
Necesitan un servidor, todavía por definir: Solicitud de reserva, Panel de la clínica. Antes de empezarlas, decidí el servidor y anotá la decisión en PROPUESTA.md.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que veterinarias tengan este problema y paguen por resolverlo.
