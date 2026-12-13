#!/usr/bin/env bash
# Crea los issues del plan de VetCarnet. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Fichas y carnet" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada mascota muestra sus vacunas aplicadas. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Calendario de dosis" --body "Fase 2: Núcleo de la propuesta. Criterio: La próxima dosis se calcula desde la última. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Recordatorios" --body "Fase 2: Núcleo de la propuesta. Criterio: Recibo el aviso antes de la dosis. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Solicitud de reserva" --body "Fase 3: Diferenciador. Criterio: El dueño pide fecha y la clínica la confirma. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Panel de la clínica" --body "Fase 3: Diferenciador. Criterio: La clínica ve reservas y dosis de la semana. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
