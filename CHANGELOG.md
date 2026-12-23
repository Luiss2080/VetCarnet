# Changelog

Todos los cambios notables de este proyecto se documentan aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado
- Diseño estilo CrucePass en cian: cabeceras ilustradas, hojas blancas, botones con degradado, diálogos propios,
  estados vacíos ilustrados y animaciones que respetan «reducir movimiento».
- Cuentas locales con roles (veterinario, recepción, tutor), registro, recuperación y cambio de contraseña.
- Mascotas, tutores, carnet con próxima dosis sugerida, recordatorios, turnos, agenda, panel semanal,
  esquemas de dosis, datos de la clínica, equipo y respaldo.
- Carnet en PDF y por WhatsApp; avisos locales el día anterior a cada dosis.
- Datos de demostración y acceso rápido de prueba en el login (solo en desarrollo).
- 28 imágenes propias (marca, cabeceras, especies, tratamientos y estados vacíos).
- Avisos dentro de la app con contador en la campana, deslizar para ocultar y «Deshacer».
- Estadísticas con gráficos animados, historial clínico con buscador y filtros, mascotas favoritas.
- Ayuda con preguntas frecuentes y reclamos con seguimiento; perfil con foto, preferencias y «Acerca de».
- Bienvenida guiada de 3 pasos y 6 imágenes nuevas.
- Diseño para tableta (contenido centrado, rejillas y formularios en 2 columnas).
- Esqueletos de carga, contadores animados, hoja inferior con resorte y aviso flotante.

### Cambiado
- Se reemplazó la plantilla genérica de listado por la app completa.
- Estilos con NativeWind (Tailwind): las pantallas usan `className`.
- Migraciones idempotentes y en cola (sin carreras al abrir la base dos veces).

- Estructura inicial del repositorio: licencia MIT, guía de contribución, código de conducta, política de seguridad, soporte, plantillas de issues y pull requests, CI y Dependabot.
- Proyecto Expo (TypeScript) con Expo Router, SQLite local con migraciones, tema, utilidades de formato y CSV, y pruebas.
- Documentación: README, arquitectura y modelo de datos.
