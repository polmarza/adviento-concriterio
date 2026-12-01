# Formulario en /comparte y banners de captación

**Fecha:** 2026-12-01 14:40
**Tipo:** Feature
**Requisitos:** M-05, S-06

## Qué se hizo
- El formulario sale de la portada y pasa a su propia página, `/comparte`.
- Bajo el calendario: banner "Comparte tu app" que lleva a `/comparte`, tarjeta "De dónde sale" con
  el crédito a Product Design Advent de Marta Cano y los botones "Monta tu propio calendario" y
  "Suscríbete a concriterio.blog", y bloque oscuro de la newsletter Con Criterio.
- Textos y enlaces de marca centralizados en `src/site.config.ts` (para quien clone el repo).
- El enlace de suscripción lleva UTM `utm_source=adviento` para medir la captación en Substack.

## Qué se modificó
- `src/components/Calendar.astro`, `src/components/SiteFooter.astro` (nuevo), `src/pages/comparte.astro` (nuevo)
- `src/pages/index.astro`, `src/pages/dia/[n].astro`, `src/site.config.ts` (nuevo)
- `tests/unit/home.test.ts`, `docs/prd.md`, `docs/design-system.md`

## Por qué
El calendario es lo principal de la portada, y el proyecto es un canal de captación para la
newsletter de concriterio.blog.
