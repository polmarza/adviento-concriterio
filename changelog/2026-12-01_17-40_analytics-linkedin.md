# Vercel Web Analytics y enlace al LinkedIn del autor

**Fecha:** 2026-12-01 17:40
**Tipo:** Configuración
**Requisitos:** ninguno

## Qué se hizo
- Se añade Vercel Web Analytics con el componente `<Analytics />` de `@vercel/analytics` en el
  layout común, así que mide todas las páginas. No usa cookies.
- "Pol Marzà" en el bloque de la newsletter enlaza a su perfil de LinkedIn.

## Qué se modificó
- `package.json`, `pnpm-lock.yaml` (`@vercel/analytics`)
- `src/components/Layout.astro`, `src/site.config.ts`
- `docs/architecture.md`

## Por qué
Saber cuánta gente llega al calendario y desde dónde, sin meter un banner de cookies. El enlace al
autor da una forma directa de contactar.
