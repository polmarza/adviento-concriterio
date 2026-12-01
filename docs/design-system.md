# Design System

Marca Con Criterio aplicada a un calendario de adviento. Se toma la idea (puertas que se abren cada
día y una ficha al abrir), no el estilo artesanal del calendario que sirvió de inspiración: aquí
manda la estética editorial de concriterio.blog, con tarjetas limpias, etiquetas lima y acentos
violeta.

---

## Paleta de colores

Tokens en `src/styles/tokens.css`. Ningún color se usa para decorar: cada uno significa algo.

| Token | Valor | Uso |
|-------|-------|-----|
| `--violet` | `#7764FF` | Acento de marca en detalles grandes (barra de progreso) |
| `--violet-deep` | `#5B47E6` | Fondos con texto blanco pequeño: puerta de **hoy**, botón primario, bloque destacado de la ficha (el `#7764FF` con texto blanco no llega a 4.5:1) |
| `--violet-soft` | `#EEEBFF` | Fondo de puertas **abiertas** (días pasados) |
| `--lime` | `#B8F03E` | Etiquetas (`HOY`, categoría) y el detalle de la marca |
| `--lime-soft` | `#F1FCD8` | Confirmaciones (propuesta enviada) |
| `--coral` | `#FF6B4A` | Errores del formulario. Nada más |
| `--ink` | `#1A1815` | Texto principal, fondo del footer |
| `--charcoal` | `#2D2A26` | Texto secundario sobre claro |
| `--text-muted` | `#6E6862` | Metadatos, cuenta atrás |
| `--off-white` | `#FAF8F5` | Fondo de página |
| `--warm-gray` | `#E8E4DF` | Bordes, puertas **cerradas** |
| `--mid-gray` | `#8A847E` | Números de puertas cerradas (oscurecido para llegar a 3:1 sobre blanco) |

Modo oscuro: no en esta versión (la marca es clara).

---

## Tipografía

- **Outfit** (300–800) para todo el texto. Titulares en 800, sin cursivas, `letter-spacing: -0.02em`.
- **Space Mono** (400/700) para etiquetas, fechas (`DIC 07`), claves de la ficha y la cuenta atrás,
  siempre en mayúsculas con `letter-spacing` amplio.
- Escala: número de puerta `clamp(40px, 6vw, 64px)` en 800; título de la ficha `clamp(28px, 4vw, 44px)`;
  cuerpo 17–18 px; etiquetas 12–13 px.
- Carga desde Google Fonts con `display=swap`.

---

## Espaciado y grid

- Base 4 px; separaciones habituales 8 / 12 / 16 / 24 / 40 / 64.
- Cuadrícula de puertas: 6 columnas en escritorio, 4 en tableta y en móvil (así caben las 24 en una pantalla de 390 px); `gap` 12–16 px;
  puertas con proporción 1:1.
- Ancho máximo del contenido 1040 px; margen lateral mínimo 16 px.

---

## Estilo de componentes

- Radio 14 px en puertas y tarjetas, 100 px en botones y pastillas.
- Bordes de 1 px `--warm-gray`; sombra suave (`--shadow`) solo en lo que se puede pulsar.
- Movimiento con `cubic-bezier(0.32, 0.72, 0, 1)`; nada dura más de 450 ms. Con
  `prefers-reduced-motion` todo es instantáneo.

---

## Tono visual

Editorial, cercano y ordenado. Ilusión de "descubrir algo cada día" sin caer en lo navideño de
postal: nada de nieve, renos ni rojo y verde. El guiño festivo se limita al gesto de abrir puertas
y a pequeños detalles (una estrella de cuatro puntas en lima junto al titular).

Textos en español natural, tuteando: "Abre la puerta de hoy", "Propón tu app".

---

## Componentes definidos

**Cabecera.** Etiqueta lima `ADVIENTO 2026`, titular "24 apps de la comunidad", subtítulo de una
línea y contador `07/24` en Space Mono con una barra de progreso fina en violeta.

**Puerta** (`<button>`), tres estados, siempre con etiqueta visible:
- *Cerrada:* fondo blanco, borde `--warm-gray`, número en `--mid-gray` y sin etiqueta: la fecha
  ya dice cuándo se abre.
- *Hoy:* fondo `--violet`, número blanco, etiqueta lima `HOY`. Sombra y ligera elevación.
- *Abierta:* fondo `--violet-soft`, número `--ink`, etiqueta `ABIERTA`.
Arriba a la izquierda, siempre la fecha (`DIC 07`). Nunca el nombre de la app.
Al abrir, la hoja gira sobre su bisagra izquierda (`rotateY`) antes de mostrar la ficha.

**Ficha** (modal `<dialog>`):
- Cabecera: pastilla `DÍA 07 · DICIEMBRE` en violeta y botón Cerrar.
- Columna de datos: filas clave/valor (`CATEGORÍA`, `AUTOR`, `FORMATO`, `FECHA`), claves en Space Mono.
- Bloque destacado en `--violet`: etiqueta, nombre de la app en 800, descripción, captura con
  esquinas redondeadas y botón blanco "Abrir la app ↗".
- Autor: avatar circular, nombre y enlaces sociales como pastillas.
- "Pruébala haciendo…": tarjeta blanca con etiqueta lima, si existe.
- En móvil, la ficha ocupa la pantalla y las columnas se apilan.

**Formulario** "Propón tu app": tarjeta blanca, campos con etiqueta encima, error en coral bajo el
campo, casilla de consentimiento, Turnstile y botón violeta. Confirmación en `--lime-soft`.

**Bajo el calendario**, en este orden y cada uno a todo el ancho:
- *Comparte tu app* (violeta suave): titular, una frase y botón a `/comparte`.
- Preguntas frecuentes.
- *De dónde sale* (tarjeta blanca): crédito a Product Design Advent de Marta Cano y botones "Monta
  tu propio calendario" (repo) y "Comparte este proyecto" (menú nativo de compartir o copiar el
  enlace). A la derecha, desde 900 px, el calendario ladeado y difuminado de la imagen OG.
- *La newsletter* (fondo `--off-white` con borde `--warm-gray`): foto del autor a la izquierda
  (encima en móvil), qué es Con Criterio y botones "Suscríbete" (negro) y "Leer concriterio.blog"
  (contorno). Textos, enlaces y foto en `src/site.config.ts`.
- Pie fino con la marca «con**criterio**.blog», «Adviento 2026 · Un proyecto de Pol Marzà» e
  iconos a su web, LinkedIn y GitHub (`site.author`).

**Página `/comparte`**: "Volver al calendario", titular "Comparte tu app" y el formulario.

---

## Referencias visuales

- Presentaciones del curso de SDD (misma paleta, Outfit + Space Mono, etiqueta lima).
- concriterio.blog.
- Inspiración de la mecánica: el calendario de adviento para product designers compartido en LinkedIn
  (solo la idea de puertas y ficha, no su estética punto de cruz). Se acredita en el README.
