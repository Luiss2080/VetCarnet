# Credenciales de demostración — VetCarnet

> Solo existen en desarrollo (`__DEV__`): se siembran en la base local al abrir el login y aparecen en la fila
> «Acceso rápido de prueba». Tocar un chip rellena usuario y contraseña; después se pulsa «Iniciar sesión».
> En la app publicada no se crean ni se muestran.

| Chip | Usuario | Contraseña | Rol | Qué muestra |
|---|---|---|---|---|
| Veterinaria | `veterinaria` | `vet12345` | Veterinario/a titular | Clínica «Veterinaria Huellitas» con 8 tutores, 13 mascotas de 6 especies, dosis vencidas, de hoy y próximas, visitas, turnos en todos los estados y 4 reclamos (recibidos, en revisión y resuelto). Ve todo. |
| Recepción | `recepcion` | `recep123` | Recepción | La misma clínica; no ve esquemas, equipo, datos de la clínica ni respaldo, y no borra. |
| Tutor | `tutor` | `tutor123` | Tutor/a | Carlos Ríos: solo ve a Toby y Michi, su carnet, sus turnos (uno pendiente y una propuesta de otra fecha), sus 3 reclamos y puede pedir turno. |
| Nueva | `nueva` | `nueva123` | Veterinario/a titular | Clínica vacía: estados vacíos y primer uso. |

Códigos de recuperación (para «¿Olvidaste tu contraseña?»): `veterinaria` → `ANAS-2026`, `nueva` → `PABL-2026`.
Las cuentas de recepción y de tutores no tienen código: el titular les pone una contraseña nueva en Ajustes › Equipo.

## Dónde se guardan
- Cuentas: `vetcarnet-cuentas.db` (contraseña con SHA-256 + sal de 16 bytes, 64 rondas; nunca en texto plano).
- Datos de la clínica demo: `vetcarnet-demo-huellitas.db`; clínica vacía: `vetcarnet-demo-nueva.db`.
- Una clínica creada desde «Crea tu clínica gratis» usa su propio archivo `vetcarnet-<aleatorio>.db`.
