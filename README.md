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
  <img src="https://img.shields.io/badge/tests-92%20pasan-339933?style=for-the-badge&logo=jest&logoColor=white" alt="92 pruebas con Jest, todas en verde" />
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

<p align="center">
  <img src="docs/screenshots/app-inicio.png" width="85%" alt="Inicio de la clínica Veterinaria Huellitas en pantalla ancha: saludo a la veterinaria, cifras de dosis vencidas, de los próximos 7 días y turnos, y accesos a aplicar vacuna, mascota, avisos, turnos, panel, tutores, estadísticas, historial y ayuda" />
</p>

<sub>Capturas reales de la versión web de la app (Chromium headless, datos de la demo local; la vista rápida a 1440×900 y el resto a 390×844 con escala 2).</sub>

| Mascotas con filtros | Ficha de la mascota |
|---|---|
| <p align="center"><img src="docs/screenshots/app-mascotas.png" width="300" alt="Lista de 13 mascotas con buscador, filtros por estado del carnet y por especie, y el estado de cada carnet"></p> | <p align="center"><img src="docs/screenshots/app-mascota.png" width="300" alt="Ficha de Luna, perra caniche, con carnet al día, edad, peso, datos del tutor y accesos para aplicar dosis, carnet en PDF y visita"></p> |
| **Agenda de turnos** | **Recordatorios de dosis** |
| <p align="center"><img src="docs/screenshots/app-agenda.png" width="300" alt="Agenda semanal con turnos, dosis que vencen, aviso de dosis vencidas y el turno confirmado del día"></p> | <p align="center"><img src="docs/screenshots/app-recordatorios.png" width="300" alt="Recordatorios con dosis vencidas por tutor y botón de WhatsApp para avisar"></p> |
| **Estadísticas** | **Panel semanal** |
| <p align="center"><img src="docs/screenshots/app-estadisticas.png" width="300" alt="Estadísticas de la clínica con cifras, cumplimiento de dosis en porcentaje y turnos por estado"></p> | <p align="center"><img src="docs/screenshots/app-panel.png" width="300" alt="Panel semanal con turnos, dosis que vencen, vencidas sin aplicar y carga por día en barras"></p> |

**Acceso y vista del tutor (390×844)**

| Inicio de sesión | Inicio del tutor | Carnet de la mascota |
|---|---|---|
| <img src="docs/screenshots/movil-acceso.png" width="260" alt="Inicio de sesión con usuario y contraseña, fila de acceso rápido de prueba por rol y redes sociales"> | <img src="docs/screenshots/movil-tutor.png" width="260" alt="Inicio del tutor con su dosis vencida, accesos para pedir turno, ver turnos, mascotas, historial y ayuda"> | <img src="docs/screenshots/movil-carnet.png" width="260" alt="Carnet de Toby con datos, estado vencido, acciones de carnet en PDF y turno, y lista de vacunas"> |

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

## ⚙️ Variables de entorno

Solo una, opcional (ver [.env.example](.env.example)):

| Variable | Uso |
|---|---|
| `EXPO_PUBLIC_DEMO` | Con valor `1` activa las cuentas y datos de demostración en una exportación web o en el APK; en desarrollo ya están activos. |

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

Última ejecución: Jest con **92 pruebas en 19 suites, todas en verde**; `tsc --noEmit` y `npm run lint` sin errores.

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
