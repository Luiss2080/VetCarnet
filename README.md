<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de VetCarnet" />
  <h1>VetCarnet</h1>
  <p><b>La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/VetCarnet/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/VetCarnet?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**VetCarnet** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** veterinarias · **Estado:** app completa sin internet; falta probar en un teléfono real.

## 🎬 Vista rápida

Capturas reales de la app en el navegador, a tamaño de celular, con datos de ejemplo ficticios.

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/app-acceso.png" width="240" alt="Inicio de sesión"><br><sub>Inicio de sesión</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/app-inicio.png" width="240" alt="Inicio de la clínica"><br><sub>Inicio de la clínica</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/app-mascotas.png" width="240" alt="Mascotas"><br><sub>Mascotas</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/app-mascota.png" width="240" alt="Ficha de la mascota"><br><sub>Ficha de la mascota</sub></td>
 </tr>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/app-agenda.png" width="240" alt="Agenda de turnos"><br><sub>Agenda de turnos</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/app-recordatorios.png" width="240" alt="Recordatorios"><br><sub>Recordatorios</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/app-estadisticas.png" width="240" alt="Estadísticas"><br><sub>Estadísticas</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/app-panel.png" width="240" alt="Panel semanal"><br><sub>Panel semanal</sub></td>
 </tr>
</table>

```text
Tutor y mascota → carnet de vacunas → próxima dosis → recordatorio
   → turno pedido por el tutor → atención → historial clínico
```

## ✨ Características

- Mascotas y tutores con foto, especie ilustrada, favoritas y estado del carnet (al día, por vencer, vencida).
- Carnet de vacunas y desparasitaciones con próxima dosis sugerida por esquema; carnet en PDF y por WhatsApp.
- Recordatorios con plantilla de WhatsApp y avisos locales; avisos dentro de la app con contador.
- Turnos pedidos por el tutor, bandeja de la clínica, agenda y panel semanal.
- Estadísticas con gráficos animados, historial clínico con filtros, ayuda con reclamos y seguimiento.
- Roles (veterinario/a, recepción, tutor/a), perfil, preferencias, respaldo JSON/CSV y bienvenida guiada.
- Tema claro u oscuro (o el del sistema) y tamaño del texto ajustable en toda la app.
- Listas fluidas con 1.000 registros (tandas de 40 con «Ver más») y límite de intentos al iniciar sesión.
- Funciona sin internet; se adapta a teléfono y tableta.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo SDK 58 (TypeScript) |
| Estilos | NativeWind 4 (Tailwind CSS) |
| Gráficos | react-native-svg |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
VetCarnet/
├── app/        # Pantallas y rutas (Expo Router)
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes, capturas y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/VetCarnet.git
   cd VetCarnet
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador.
   ```bash
   npm run web    # http://localhost:8087
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo (SQLite): no hay servidor ni cuentas en la nube.
- Las contraseñas locales se guardan con sal y hash. Protegen la entrada a la app, pero no reemplazan el bloqueo del teléfono.
- El respaldo se hace a mano: si se pierde el teléfono sin haber guardado uno, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real: hasta ahora se verificó en el navegador.
- Sincronización entre dispositivos: el turno del tutor se ve en el mismo teléfono, porque no hay servidor.
- El detalle está en [ESTADO.md](docs/ESTADO.md), en el [backlog](docs/BACKLOG.md) y en la [auditoría](docs/AUDITORIA.md).

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · VetCarnet</sub>
</div>
