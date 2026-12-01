# Banner de la newsletter con foto y sin fondo de color

**Fecha:** 2026-12-01 19:40
**Tipo:** Feature
**Requisitos:** ninguno

## Qué se hizo
- El banner de Con Criterio deja el fondo violeta: ahora es una tarjeta del color crema de la web
  con borde fino, para que pese menos que el resto de la portada.
- Foto del autor a la izquierda del texto (encima en móvil), configurable en `site.author.photo`.
- "Suscríbete" pasa a botón negro y "Leer concriterio.blog" a botón de contorno.

## Qué se modificó
- `src/components/SiteFooter.astro`, `src/site.config.ts`
- `public/img/pol-marza.jpg` (nuevo, 480×480, 29 KB)
- `docs/design-system.md`

## Por qué
El bloque violeta competía con el calendario y no terminaba de encajar; la foto le pone cara a quien
escribe la newsletter.
