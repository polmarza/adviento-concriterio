# Invitación a difundir el calendario en el correo del día

**Fecha:** 2026-12-01 18:40
**Tipo:** Feature
**Requisitos:** S-01

## Qué se hizo
El correo que recibe cada creador el día que se abre su puerta pasa a titularse "Hoy se comparte
tu producto" y usa menos la palabra "puerta". Añade un bloque "Cómo hacer que la vea más gente":
explica que el calendario es un proyecto de la comunidad y le anima a publicar en LinkedIn sobre el
calendario (una iniciativa del autor, `site.author`, con 24 apps del 1 al 24 de diciembre, y hoy le
toca a la suya), enlazando su ficha y etiquetando al autor para que lo comparta también. Incluye un
botón "Publicar en LinkedIn" con la URL de su ficha.

Debajo, "Cómo compartir tu ficha": una ficha de ejemplo ("Tu app", día 7) con una flecha que
señala "Compartir este día" (`public/email/compartir-ficha.png`, servida desde el propio sitio y
generada desde `scripts/og/email-share.html` con `scripts/og/render.sh`) y tres pasos: abrir la
ficha, pulsar el botón y pegar el enlace en LinkedIn etiquetando al autor.

El HTML se genera en una función pura, `dayOpenEmail`, con su test.

## Qué se modificó
- `src/lib/mail.ts`
- `tests/unit/mail.test.ts` (nuevo)
- `public/email/compartir-ficha.png` y `scripts/og/email-share.html` (nuevos), `scripts/og/render.sh`

## Por qué
El día que se abre una puerta es cuando más interés tiene el creador en que llegue gente. Si
publica él y el autor lo comparte, la puerta llega a las dos redes a la vez.
