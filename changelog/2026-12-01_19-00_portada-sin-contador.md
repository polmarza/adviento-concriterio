# Portada sin cuenta atrás y con más aire

**Fecha:** 2026-12-01 19:00
**Tipo:** Fix
**Requisitos:** ninguno

## Qué se hizo
- Las puertas cerradas ya no muestran "En N d": la fecha de la puerta ya dice cuándo se abre. Al
  pulsar una cerrada, el aviso dice solo "La puerta N se abre el N de diciembre."
- Más espacio entre el banner "Comparte tu app" y las preguntas frecuentes, entre estas y los
  bloques del pie, y en la franja final.

## Qué se modificó
- `src/components/Calendar.astro`, `src/scripts/calendar.ts`
- `src/components/Faq.astro`, `src/components/SiteFooter.astro`

## Por qué
La cuenta atrás repetía lo que ya dice la fecha, y la parte baja de la portada se veía apretada.
