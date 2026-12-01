# Página de agradecimiento con botones para compartir

**Fecha:** 2026-12-01 17:00
**Tipo:** Feature
**Requisitos:** M-05

## Qué se hizo
- Al enviar una propuesta, el formulario lleva a `/comparte/gracias` en lugar de mostrar una tarjeta
  junto al formulario.
- La página destaca "¡Gracias por compartir tu app!" y anima a compartir la iniciativa con un botón
  para copiar el enlace y otros para LinkedIn, X, WhatsApp y Bluesky. Iconos de Simple Icons;
  LinkedIn no está en esa librería y se dibuja un icono genérico.
- Debajo, "Proponer otra app", "Ver el calendario" y los bloques de "De dónde sale" y la newsletter.
- La página no se indexa.

## Qué se modificó
- `src/pages/comparte/gracias.astro` (nuevo), `src/components/ShareButtons.astro` (nuevo)
- `src/components/SubmitForm.astro`, `src/scripts/calendar.ts`, `package.json` (`simple-icons`)

## Por qué
El momento de enviar es cuando más ganas hay de difundir el calendario: la página de éxito tiene que
dar protagonismo al agradecimiento y a compartir.
