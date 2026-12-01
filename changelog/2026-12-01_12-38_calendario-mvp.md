# Primera versión del calendario de adviento

**Fecha:** 2026-12-01 12:38
**Tipo:** Feature
**Requisitos:** M-01, M-02, M-03, M-04, M-05, M-06, M-07, M-08, S-01, S-02, S-03, S-04 (M-05, M-06 y S-01 escritos pero sin probar contra Supabase y Resend reales)

## Qué se hizo
- Proyecto Astro 7 en modo servidor con el adaptador de Vercel.
- Portada con 24 puertas en tres estados (hoy, abierta, cerrada), cuenta atrás al pulsar una cerrada
  y animación de bisagra al abrir.
- Ficha del día en un `<dialog>` que se rellena desde `/api/days/N` con `textContent`.
- Bloqueo por fecha en servidor (Europe/Madrid): 403 sin datos para días futuros, `no-store`.
- Vista previa privada con `?preview=<token>` y cookie httpOnly.
- `/dia/N` como enlace compartible con metadatos Open Graph de la app si la puerta está abierta.
- Formulario "Propón tu app" con validación en servidor, campo trampa, Turnstile opcional y
  subida de capturas y avatares a Supabase Storage.
- Correo de revisión con enlaces firmados (HMAC) y página `/revisar` que pide confirmar con un POST.
- Asignación a la siguiente puerta libre a partir de mañana y app de respaldo para días vacíos.
- Cron diario que avisa al creador cuando se abre su puerta.
- Modo plantilla: sin Supabase, lee `data/days.example.json` y oculta el formulario.

## Qué se modificó
- `astro.config.mjs`, `package.json`, `tsconfig.json`, `vitest.config.ts`, `vercel.json`
- `src/pages/` (portada, `dia/[n]`, `revisar`, `api/days/[n]`, `api/submit`, `api/cron/notify`)
- `src/components/`, `src/scripts/calendar.ts`, `src/styles/global.css`, `src/lib/`
- `data/days.example.json`, `supabase/migrations/20261201000000_submissions.sql`
- `tests/unit/` (31 tests), `.env.example`, `README.md`, `docs/design-system.md`

## Por qué
Lanzar hoy el calendario con el post de LinkedIn y abrir las propuestas a la comunidad, con un repo
que cualquiera pueda clonar para montar el suyo.
