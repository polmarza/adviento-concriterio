# Revisión de seguridad antes de publicar el repo

**Fecha:** 2026-12-01 14:10
**Tipo:** Fix
**Requisitos:** ninguno

## Qué se hizo
- Las imágenes subidas y las remotas (og:image, capturas) se validan por sus bytes (PNG, JPEG, GIF,
  WEBP) y se guardan con ese tipo real, no con el que declara el navegador o el servidor remoto.
  Un HTML o un SVG con extensión `.png` se rechaza.
- Middleware con cabeceras de seguridad: `X-Content-Type-Options`, `X-Frame-Options: DENY`,
  `Referrer-Policy`, `Permissions-Policy` y HSTS en producción.
- Revisado sin cambios: bloqueo por fecha, firmas HMAC de revisión con confirmación por POST,
  RLS sin políticas públicas, escape de HTML en correos y fichas (`textContent`), URLs solo
  http(s), salvaguardas SSRF y secretos fuera del historial de git.

## Qué se modificó
- `src/lib/validate.ts`, `src/lib/metadata.ts`, `src/pages/api/submit.ts`, `src/middleware.ts`
- `tests/unit/validate.test.ts`

## Por qué
El repositorio pasa a ser público y el formulario queda abierto a cualquiera.

## Pendiente
- Turnstile sin configurar: hasta entonces la única barrera antispam es el campo trampa.
- Sin límite de peticiones en `/api/submit` y `/api/metadata`.
