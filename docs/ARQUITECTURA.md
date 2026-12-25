# Arquitectura de VetCarnet

## Principios

- **Offline primero:** todo vive en SQLite dentro del dispositivo; no hay servidor.
- **Sin costos:** ninguna dependencia de pago ni suscripción.
- **Simple de evolucionar:** pantallas en `app/`, lógica de datos en `src/db/`, utilidades en `src/lib/`.

## Capas

| Carpeta | Responsabilidad |
|---|---|
| `app/` | Rutas y pantallas (Expo Router, rutas por archivo) |
| `src/db/` | Esquema, migraciones y consultas SQLite (avisos, favoritos, reclamos, estadísticas, historial…) |
| `src/lib/` | Reglas puras con pruebas: dosis, recordatorios, turnos, avisos, estadísticas, historial, reclamos, preferencias |
| `src/components/ui/` | Kit de interfaz: pantalla, hojas, botones, diálogos, aviso flotante, esqueletos, rejilla, deslizar |
| `src/components/graficos/` | Gráficos SVG animados (barras, dona, anillo) con `react-native-svg` |
| `src/ui/` | Tokens de marca, imágenes, movimiento (reducir animaciones) y `useDisposicion()` para tableta |

## Estilos: NativeWind (Tailwind)

- `tailwind.config.js` guarda los tokens de marca (cian, acento naranja, radios 24/18/16/999, sombras).
- `babel.config.js` usa `jsxImportSource: 'nativewind'` y `nativewind/babel`; `metro.config.js` envuelve la
  configuración con `withNativeWind` (`global.css`) sin perder el `.wasm` ni las cabeceras COOP/COEP de SQLite web.
- Los componentes usan `className`. `StyleSheet` queda solo para sombras, transformaciones y valores calculados
  (por ejemplo, colores que dependen del estado).
- `src/ui/nativewind.ts` registra `LinearGradient` y `Animated.View/Text` para que acepten `className`.

## Tableta

`useDisposicion()` (`src/ui/responsivo.ts`) devuelve ancho, si es tableta (≥ 768 px) y cuántas columnas usar.
`Pantalla` centra el contenido con ancho máximo de 960 px, `Rejilla` reparte tarjetas en 2 o 3 columnas,
`FilaCampos` pone campos de formulario lado a lado y las hojas y diálogos tienen ancho máximo.

## Migraciones

El esquema se versiona con `PRAGMA user_version`. Cada elemento de `MIGRACIONES` en `src/db/schema.ts` (texto SQL
o función) se aplica una sola vez y en orden, dentro de una transacción que vuelve a leer `user_version`; una cola
por base evita que dos aperturas migren a la vez. Las migraciones son idempotentes (`IF NOT EXISTS`, columnas
agregadas solo si faltan). Para cambiar tablas, agrega una migración nueva al final; nunca edites una ya publicada.

## Modelo de datos

Ver [DATOS.md](DATOS.md). Tablas principales: `duenos`, `mascotas` (con `foto`), `vacunas` (dosis con lote, tipo y
aviso), `consultas`, `esquemas`, `reservas`, `ajustes`, `avisos`, `favoritos` y `reclamos`. Las cuentas viven en
una base aparte (`vetcarnet-cuentas.db`).

## Distribución

Se distribuye como APK con `npm run build:apk` (EAS Build local, sin costo) o se prueba con Expo Go durante el desarrollo.
