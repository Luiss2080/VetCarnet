<div align="center">

<img src="docs/assets/logo.svg" alt="VetCarnet" width="96" height="96"/>

# VetCarnet

**La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[Propuesta](#propuesta) · [Características](#características) · [Stack](#stack) · [Estructura](#estructura) · [Configuración](#configuración) · [Pruebas](#pruebas) · [Contribuir](#contribuir) · [Licencia](#licencia)

</div>

---

## Propuesta

La veterinaria envía recordatorios y el dueño reserva la vacuna desde el carnet.

**Para:** Veterinarias · **Estado:** app completa sin internet; falta probar en un teléfono real · [Estado](docs/ESTADO.md) · [Cuentas de prueba](docs/CREDENCIALES.md)

## Características

- Mascotas y tutores con foto, especie ilustrada, favoritas y estado del carnet (al día, por vencer, vencida).
- Carnet de vacunas y desparasitaciones con próxima dosis sugerida por esquema; carnet en PDF y por WhatsApp.
- Recordatorios con plantilla de WhatsApp y avisos locales; avisos dentro de la app con contador.
- Turnos pedidos por el tutor, bandeja de la clínica, agenda y panel semanal.
- Estadísticas con gráficos animados, historial clínico con filtros, ayuda con reclamos y seguimiento.
- Roles (veterinario/a, recepción, tutor/a), perfil, preferencias, respaldo JSON/CSV y bienvenida guiada.
- Tema claro u oscuro (o el del sistema) y tamaño del texto ajustable en toda la app.
- Listas fluidas con 1.000 registros (tandas de 40 con «Ver más») y límite de intentos al iniciar sesión.
- Funciona sin internet; se adapta a teléfono y tableta.

Lo que falta está en [ESTADO.md](docs/ESTADO.md), en el [backlog](docs/BACKLOG.md) y en la [auditoría](docs/AUDITORIA.md).

## Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo SDK 58 (TypeScript) |
| Estilos | NativeWind 4 (Tailwind CSS) |
| Gráficos | react-native-svg |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

## Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (7 días)
3. Diferenciador (10 días)
4. Piloto y lanzamiento (12 días)

[Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## Estructura

```
VetCarnet/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/VetCarnet.git
cd VetCarnet
npm install
npx expo start      # Expo Go
npm run web         # navegador en http://localhost:8087
```

## Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

## Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
