# Imágenes para generar con Codex — VetCarnet

> Objetivo: que VetCarnet tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login
> con escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva,
> ilustraciones de estado vacío uniformes y un catálogo propio (especies y tipos de tratamiento).

## Cómo usar este archivo

1. Copia cada prompt (bloque de código) tal cual en Codex.
2. Genera con el **tamaño de generación** indicado y recorta o redimensiona al **tamaño final**.
3. Guarda con el nombre exacto en la ruta indicada (`assets/images/<tipo>/<nombre>.png`). Que pese menos de 500 KB.
4. Revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).

## La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en VetCarnet |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/app-icon.png`: carnet con huella y jeringa 3D, arco coral |
| `cabecera_login.png` (escena a la derecha, marca a la izquierda, base blanca con curva) | 841×535 | `cabeceras/cabecera-login.png`: clínica veterinaria con perro y gato |
| `pie_login.png` (ola oscura con skyline tenue) | 841×255 | `cabeceras/pie-login.png`: ola petróleo con huellas tenues |
| `cabecera_estudiante.png` (escena a la derecha, izquierda libre, curva) | 841×375 | `cabeceras/cabecera-inicio.png`: consultorio con mascota |
| Ilustraciones de vacío (planas, una figura, sombra elíptica) | — | `vacios/vacio-*.png` |
| Catálogo (íconos de categorías) | — | `especies/especie-*.png` y `tratamientos/tratamiento-*.png` |
| Franja de documentos | — | `carnet/carnet-marca.png` (encabezado del carnet y del PDF) |

**Diferencia con CrucePass:** las imágenes **no llevan texto**. Nombre, eslogan y saludo los pone el código.

## Paleta (de `src/ui/tokens.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#06B6D4` | Cian de marca: cielo, brillos, inicio del degradado |
| `secundario` | `#0891B2` | Cian medio: superficies principales |
| `oscuro` | `#0E7490` | Cian oscuro: sombras y botones |
| `profundo` | `#164E63` | Petróleo: olas oscuras y fondos profundos |
| `claro` | `#CFFAFE` | Cian muy claro: fondos suaves |
| `acento` | `#F97316` | Coral-naranja: arco y cintas de acento (como el verde de CrucePass) |
| `exito` | `#10B981` | Verde: solo para el detalle positivo («al día») |
| `fondo` | `#F0F9FB` | Color al que se funden las curvas inferiores |
| `tinta` | `#0F172A` | Siluetas y líneas finas |

**Concepto visual:** una clínica veterinaria moderna y cálida de una ciudad latinoamericana; perros, gatos y
otras mascotas sanas y contentas; el carnet de vacunas, la jeringa, el escudo de salud y la huella como símbolos.
Luz de mañana clara.

**Evita en todas las imágenes:** texto, letras o números; logos o marcas reales (laboratorios, alimentos,
clínicas); envases con etiquetas legibles; rostros humanos realistas identificables; sangre o agujas
agresivas; marcas de agua; el verde #1E9B47 de CrucePass como color dominante.

---

## 1. Logo e ícono de la app

- **Archivo:** `assets/images/marca/app-icon.png`
- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** ícono del teléfono, logo del login y de la cabecera de Inicio.

```
Ícono de aplicación móvil para "VetCarnet", un carnet digital de vacunas de mascotas para veterinarias. Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. Dentro, centrado y algo inclinado, un carnet o libreta de salud blanco con tapa cian #06B6D4 y una huella de mascota grande en blanco en la tapa. Delante, en diagonal, una jeringa pequeña estilizada y redondeada (sin aguja visible, solo la punta roma) en blanco y cian, y un pequeño escudo con una cruz en coral #F97316.

Fondo del cuadrado: degradado diagonal de cian #06B6D4 (arriba a la izquierda) a petróleo #164E63 (abajo a la derecha), con un brillo suave arriba. Un arco grueso coral-naranja #F97316, con brillo, recorre el borde inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se tiene que entender bien a 48 px: pocas piezas, siluetas claras, buen contraste.

Sin texto, sin letras, sin números, sin marcas reales, sin personas. Alta definición.
```

## 2. Primer plano del ícono adaptable (Android)

- **Archivo:** `assets/images/marca/adaptive-icon.png`
- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** **transparente**
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage`, con `backgroundColor: "#0891B2"`.

```
El mismo símbolo del ícono de VetCarnet: libreta de salud blanca con tapa cian #06B6D4 y una huella blanca, con una jeringa redondeada y un pequeño escudo coral #F97316 delante, estilo 3D brillante.

Fondo completamente transparente (PNG con canal alfa): sin cuadrado, sin degradado, sin sombra de fondo. El símbolo centrado ocupa como máximo el 60% central del lienzo, con margen amplio y parejo.

Sin texto, sin letras, sin marcas.
```

## 3. Pantalla de carga (splash)

- **Archivo:** `assets/images/marca/splash.png`
- **Generación:** 1024×1536 · **Final:** 1024×1536 · **Fondo:** opaco
- **Uso:** `app.json` → `splash.image` con `resizeMode: "cover"` y `backgroundColor: "#164E63"`.

```
Pantalla de carga vertical para la app móvil "VetCarnet". Fondo en degradado vertical de petróleo #164E63 (abajo) a cian #0891B2 y #06B6D4 (arriba), con ondas curvas muy sutiles y un brillo suave en el centro.

En el centro exacto, el ícono de la app: cuadrado redondeado con una libreta de salud de tapa cian con huella blanca y una jeringa redondeada, estilo 3D brillante, con un halo de luz cian claro detrás. Debajo del ícono dejar espacio libre.

En el tercio inferior, huellas de mascota muy tenues y semitransparentes en cian claro y una línea curva fina coral #F97316 que cruza de lado a lado.

Minimalista y elegante. Sin texto, sin letras, sin logos reales.
```

## 4. Cabecera del login

- **Archivo:** `assets/images/cabeceras/cabecera-login.png`
- **Generación:** 1536×1024 · **Final:** 1536×977 · **Fondo:** opaco
- **Uso:** parte superior de `app/login.tsx`. El logo, «VetCarnet» y el eslogan van encima, a la izquierda.

```
Ilustración de cabecera horizontal para la pantalla de inicio de sesión de una app de carnet de vacunas para mascotas, estilo render 3D semirrealista muy pulido, como una ilustración publicitaria.

Mitad derecha: la fachada moderna de una clínica veterinaria pequeña con ventanal de vidrio, toldo cian #06B6D4, plantas en macetas y una puerta clara; delante, sentados en la vereda, un perro mediano de pelaje dorado y un gato atigrado gris, sanos y contentos, mirando al frente. Un cartel colgante redondo con una huella blanca (sin texto). Cielo despejado de mañana en degradado de cian claro a blanco, con nubes suaves.

Mitad izquierda: casi vacía. Cielo claro que se aclara hacia blanco. Esta zona se reserva para el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia de blanco #FFFFFF que sube de izquierda a derecha y tapa la base de la escena. Sobre el borde de la curva, una franja fina coral #F97316 y otra cian #06B6D4, con brillo, como la cinta de color de CrucePass.

Paleta dominante: cianes y petróleos (#06B6D4, #0891B2, #164E63), blancos y toques de coral. Nítida, luminosa y amigable.

Sin texto, sin letras, sin números, sin logos ni marcas reales, sin personas, sin marca de agua.
```

## 5. Pie del login

- **Archivo:** `assets/images/cabeceras/pie-login.png`
- **Generación:** 1536×1024 · **Final:** 1536×466 (franja inferior) · **Fondo:** opaco
- **Uso:** borde inferior de `app/login.tsx`, con el lema y las redes encima.

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.

Arriba de la banda: blanco puro #FFFFFF. Desde la izquierda nace una ola amplia y elegante que baja y llena la parte inferior con un degradado de petróleo #164E63 (abajo a la izquierda) a cian #0891B2 (derecha). Sobre el borde superior de la ola corren dos líneas curvas finas y brillantes: una coral #F97316 y otra cian claro #06B6D4.

Dentro de la ola, a la derecha, siluetas muy tenues y semitransparentes de un perro y un gato sentados y algunas huellas, en cian con 20% de opacidad.

En el centro de la zona oscura, un espacio liso y despejado para un lema en blanco que pondrá el código.

Sin texto, sin letras, sin logos, sin personas, sin marca de agua. Proporción final muy panorámica (≈3,3:1): todo lo importante en la franja central horizontal.
```

## 6. Cabecera de Inicio y de las pantallas

- **Archivo:** `assets/images/cabeceras/cabecera-inicio.png`
- **Generación:** 1536×1024 · **Final:** 1536×685 · **Fondo:** opaco
- **Uso:** `EncabezadoApp` (todas las pantallas). El código pone encima un degradado cian que va de opaco a transparente de izquierda a derecha.

```
Banner horizontal para la cabecera de la pantalla principal de una app veterinaria, estilo render 3D semirrealista pulido.

Lado derecho (40% del ancho): el interior luminoso de un consultorio veterinario moderno: una mesa de atención blanca con un cachorro beagle contento sentado encima, un estetoscopio apoyado, una repisa con frascos sin etiquetas y una planta. Luz cálida de ventana.

Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de petróleo #164E63 (arriba a la izquierda) a cian #0891B2 y #06B6D4 hacia la derecha, sin objetos, para el saludo, el nombre y dos botones redondos.

Borde inferior: una curva suave y amplia en color #F0F9FB que sube levemente hacia la derecha, para que una tarjeta blanca se monte encima. Sobre la curva, una línea fina coral #F97316.

Sin texto, sin letras, sin números, sin logos ni etiquetas legibles, sin personas, sin marca de agua.
```

## 7. Franja del carnet (pantalla y PDF)

- **Archivo:** `assets/images/carnet/carnet-marca.png`
- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** **transparente**
- **Uso:** encabezado del carnet en `app/(app)/carnet/[id].tsx` y del PDF que se comparte.

```
Franja decorativa horizontal muy ancha para el encabezado de un carnet de vacunas de mascotas impreso o en PDF. Estilo vectorial limpio y elegante.

A la izquierda, espacio libre para el logo y los datos de la clínica. En la mitad derecha, ondas curvas suaves superpuestas que entran desde el borde derecho: una cian #06B6D4, una petróleo #164E63 con transparencia y una línea fina coral #F97316. Detrás de las ondas, huellas de mascota lineales muy tenues en cian claro #CFFAFE.

Fondo completamente transparente (PNG con alfa). Debe verse bien impreso en blanco y negro. Sin texto, sin letras, sin números, sin marcas.
```

## 8. Ilustraciones de estado vacío

- **Archivos:** `assets/images/vacios/vacio-*.png`
- **Generación:** 1024×1024 · **Final:** 640×640 · **Fondo:** **transparente**
- **Uso:** estados vacíos de las listas (se muestran a 150×150).

Todas de la misma familia: mismo grosor, misma sombra, misma paleta.

```
Ilustración de estado vacío para una app móvil veterinaria, estilo plano moderno con volumen suave (pocos degradados, bordes redondeados, sin texturas), al estilo de las ilustraciones de CrucePass: una figura principal centrada, contorno limpio y una sombra elíptica gris clara #DCE3E9 debajo.

Paleta estricta: cian #06B6D4, cian medio #0891B2, cian muy claro #CFFAFE, petróleo #164E63, coral #F97316 solo para un detalle, verde #10B981 solo para un detalle positivo, blanco y azul pizarra #0F172A para líneas finas.

Escena: {ESCENA}

Composición centrada con 15% de margen a cada lado, amigable y simple, que se lea bien a 150 px. Fondo completamente transparente (PNG con alfa). Sin texto, sin letras, sin números, sin rostros humanos, sin marcas.
```

| Archivo | Pantalla | `{ESCENA}` |
|---|---|---|
| `vacio-mascotas.png` | Mascotas sin datos | un perrito y un gatito sentados juntos sobre un cojín redondo cian, con un círculo coral con signo «+» al lado |
| `vacio-carnet.png` | Carnet sin dosis | una libreta de salud abierta con páginas en blanco, una huella en la tapa y una jeringa redondeada apoyada al lado |
| `vacio-al-dia.png` | Recordatorios: nada pendiente | un escudo grande con check verde delante de un calendario con casillas marcadas, y una huella pequeña |
| `vacio-reservas.png` | Bandeja de turnos vacía | un calendario de escritorio con una huella en la hoja y un reloj pequeño al lado, con un sobre cerrado |
| `vacio-visitas.png` | Sin visitas registradas | un estetoscopio enrollado junto a un portapapeles con líneas vacías y una huella en la esquina |
| `vacio-busqueda.png` | Búsqueda sin resultados | una lupa cian grande sobre una tarjeta en blanco con líneas tenues y una huella con signo de interrogación |
| `vacio-equipo.png` | Equipo sin cuentas | una bata veterinaria colgada en un perchero con un estetoscopio y un círculo coral con signo «+» |
| `vacio-error.png` | Error al cargar | una nube gris azulada con un pequeño rayo y una flecha circular de reintentar en cian |
| `vacio-tutores.png` | Tutores sin datos | dos siluetas simples de personas sin rostro con una correa de perro y un collar, y un signo «+» |

## 9. Catálogo de especies

- **Archivos:** `assets/images/especies/especie-*.png`
- **Generación:** 1024×1024 · **Final:** 512×512 · **Fondo:** **transparente**
- **Uso:** chips de especie en el formulario y el filtro, miniatura de cada mascota, cabecera de la ficha y carnet.

Todas de la misma familia: misma cámara, mismo tamaño aparente, misma luz.

```
Ilustración 3D estilo «clay» pulido (render suave, bordes redondeados, materiales mate con brillos leves) para el catálogo de una app veterinaria. Un solo animal centrado, sano y amigable, sentado o de frente en tres cuartos, sobre una pequeña base redonda cian claro #CFFAFE con sombra suave debajo.

Animal: {ANIMAL}

Paleta: colores naturales del animal, suaves y cálidos, con acentos cian #06B6D4 y un pequeño collar o pañuelo coral #F97316. Luz de estudio suave desde arriba a la izquierda. El animal ocupa el 75% del lienzo con margen parejo. Fondo completamente transparente (PNG con alfa). Sin texto, sin letras, sin números, sin placas con nombres, sin logos ni marcas, sin personas.
```

| Archivo | Especie | `{ANIMAL}` |
|---|---|---|
| `especie-perro.png` | Perro | un perro mediano mestizo de pelaje dorado claro con orejas caídas y la lengua afuera |
| `especie-gato.png` | Gato | un gato atigrado gris con ojos verdes, sentado con la cola alrededor de las patas |
| `especie-ave.png` | Ave | un loro verde pequeño con mejillas amarillas posado sobre una ramita corta |
| `especie-conejo.png` | Conejo | un conejo blanco y café de orejas largas, sentado |
| `especie-roedor.png` | Roedor | un hámster dorado regordete sosteniendo una semilla |
| `especie-reptil.png` | Reptil | una tortuga terrestre pequeña de caparazón verde oliva con dibujos suaves |
| `especie-otro.png` | Otra | una huella grande de mascota en cian con un pequeño corazón coral, como símbolo genérico de «otra mascota» |

## 10. Catálogo de tipos de tratamiento

- **Archivos:** `assets/images/tratamientos/tratamiento-*.png`
- **Generación:** 1024×1024 · **Final:** 512×512 · **Fondo:** **transparente**
- **Uso:** elegir el tipo al aplicar una dosis, ícono de cada fila del carnet y de los recordatorios.

```
Ilustración 3D isométrica estilo «clay» pulido (render suave, bordes redondeados, materiales mate con brillos leves) para el catálogo de una app veterinaria. Un solo objeto centrado sobre una pequeña base redonda cian claro #CFFAFE con sombra suave.

Objeto: {OBJETO}

Paleta: blancos, cian #06B6D4, cian medio #0891B2, petróleo #164E63 y detalles coral #F97316. Luz de estudio suave. El objeto ocupa el 75% del lienzo. Fondo completamente transparente (PNG con alfa). Sin texto, sin letras, sin números, sin etiquetas legibles, sin marcas de laboratorios, sin personas.
```

| Archivo | Tipo | `{OBJETO}` |
|---|---|---|
| `tratamiento-vacuna.png` | Vacuna | un frasco pequeño de vacuna con tapa coral y una jeringa redondeada sin aguja visible, junto a un escudo cian con una cruz |
| `tratamiento-interna.png` | Desparasitación interna | un comprimido grande partido por la mitad y un blíster con pastillas cian, junto a una huella |
| `tratamiento-externa.png` | Desparasitación externa | una pipeta antipulgas cian con gota coral y un collar antiparasitario enrollado |
| `tratamiento-otro.png` | Otro tratamiento | un maletín veterinario blanco con una cruz coral y un estetoscopio asomando |

## 11. Bienvenida guiada (onboarding) y vacíos nuevos

### Bienvenida (3 pasos)
- **Archivos:** `assets/images/ilustraciones/onboarding-1.png`, `onboarding-2.png`, `onboarding-3.png`
- **Generación:** 1536×1024 · **Final:** 900×600 · **Fondo:** **transparente**
- **Uso:** los tres pasos de la bienvenida que se ve la primera vez que se abre la app.

```
Ilustración para la bienvenida de una app móvil veterinaria, estilo plano moderno con volumen suave (pocos degradados, bordes redondeados, sin texturas), de la misma familia que las ilustraciones de estado vacío: escena centrada, contorno limpio y una sombra elíptica gris clara #DCE3E9 debajo.

Paleta estricta: cian #06B6D4, cian medio #0891B2, cian muy claro #CFFAFE, petróleo #164E63, coral #F97316 solo para detalles, verde #10B981 solo para un detalle positivo, blanco y azul pizarra #0F172A para líneas finas.

Escena: {ESCENA}

Composición horizontal centrada con 10% de margen. Fondo completamente transparente (PNG con alfa). Sin texto, sin letras, sin números, sin rostros humanos realistas, sin marcas.
```

| Archivo | Paso | `{ESCENA}` |
|---|---|---|
| `onboarding-1.png` | El carnet siempre a mano | un perro y un gato contentos junto a una libreta de salud grande abierta con una huella en la tapa y un escudo cian con check |
| `onboarding-2.png` | La próxima dosis, calculada | un calendario de escritorio con un día marcado en coral, una jeringa redondeada sin aguja visible y una campanita de aviso |
| `onboarding-3.png` | Turnos y avisos al tutor | un teléfono móvil con burbujas de chat en blanco sin texto, un sobre y un gatito asomado detrás del teléfono |

### Vacíos nuevos
Mismo prompt y medidas de la sección 8.

| Archivo | Pantalla | `{ESCENA}` |
|---|---|---|
| `vacio-notificaciones.png` | Avisos sin novedades | una campana cian grande en reposo con una pequeña huella colgando del badajo y un check verde a un lado |
| `vacio-favoritos.png` | Sin favoritas | una estrella coral grande con una huella cian en el centro, apoyada sobre un cojín redondo |
| `vacio-ayuda.png` | Ayuda y reclamos | un salvavidas cian y blanco con una burbuja de chat en blanco sin texto y un signo de interrogación redondeado |

---

## Lista de control al recibir las imágenes

- [ ] Colores de la paleta: cianes y petróleo dominantes, coral solo como acento.
- [ ] Sin texto, logos reales, etiquetas legibles ni marcas de agua.
- [ ] Zonas libres (izquierda de las cabeceras, centro del pie) despejadas.
- [ ] Curvas inferiores que terminan en `#F0F9FB` o blanco, según la imagen.
- [ ] PNG transparentes (adaptive, vacíos, especies, tratamientos, carnet) con fondo realmente transparente;
      sin esquinas negras.
- [ ] Cada archivo pesa menos de 500 KB.
- [ ] Un commit por imagen y otro por cada cambio de código que la use.
