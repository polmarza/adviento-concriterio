# Imagen de la app desde la og:image o subida con recorte automático

**Fecha:** 2026-12-01 13:45
**Tipo:** Feature
**Requisitos:** S-04, S-05

## Qué se hizo
- "Comprobar" también trae la `og:image` (o `twitter:image`) de la web y la muestra como imagen
  de la app.
- Se puede subir una imagen propia, que sustituye a la de la web; se recorta sola al centro a 16:9
  (1600×900, JPEG) antes de enviarse. La foto del autor se recorta a cuadrado (400×400).
- Al aprobar, la imagen se copia al bucket de Supabase; si no hay ninguna, se guarda una captura de
  Microlink. Las descargas remotas usan las mismas salvaguardas contra SSRF que los metadatos.
- Funciones de Vercel con `maxDuration: 30` para dar tiempo a la captura al aprobar.
- Puerta 1 con "Product Design Advent" de martalu, el calendario en el que se inspira este, con su
  captura guardada en el bucket.

## Qué se modificó
- `src/lib/metadata.ts`, `src/lib/repo/supabase.ts`, `src/lib/validate.ts`, `src/lib/types.ts`
- `src/components/SubmitForm.astro`, `src/scripts/calendar.ts`, `astro.config.mjs`
- `tests/unit/metadata.test.ts`, `docs/architecture.md`

## Por qué
Menos trabajo para quien propone una app, imágenes con un encuadre homogéneo en las fichas, y que
ninguna ficha se quede sin imagen si la web original cambia.
