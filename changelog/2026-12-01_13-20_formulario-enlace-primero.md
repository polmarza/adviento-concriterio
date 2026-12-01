# Formulario con el enlace primero y textos de "Comparte tu app"

**Fecha:** 2026-12-01 13:20
**Tipo:** Feature
**Requisitos:** S-05

## Qué se hizo
- El titular "¿Has hecho una app? Que ocupe una puerta." pasa a "Comparte tu app", y los botones
  "Propón tu app" a "Comparte tu app".
- El enlace es el primer campo del formulario, con un botón "Comprobar" (también con Enter) que
  rellena el nombre y la descripción desde los metadatos de la web. No sobrescribe lo que el
  creador ya haya escrito.
- Nueva ruta `/api/metadata` que descarga la página en el servidor con límites contra SSRF.
- El desplegable de categoría tiene su propia flecha, separada del borde.

## Qué se modificó
- `src/components/Calendar.astro`, `src/components/SubmitForm.astro`, `src/scripts/calendar.ts`
- `src/lib/metadata.ts`, `src/pages/api/metadata.ts`, `tests/unit/metadata.test.ts`
- `docs/prd.md` (S-05), `docs/architecture.md`

## Por qué
El titular sonaba artificial, y pedir el nombre y la descripción a mano cuando ya están en la web
de la app es fricción innecesaria.
