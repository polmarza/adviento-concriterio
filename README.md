# Adviento Con Criterio

Un calendario de adviento con 24 apps hechas por la comunidad. Cada día de diciembre se abre una
puerta y, detrás, aparece una ficha con la app, quién la ha hecho y cómo probarla.

Las puertas solo se abren en su día (hora de Madrid), y no se pueden espiar: el contenido de una
puerta cerrada no sale nunca del servidor.

**¿Quieres el tuyo?** Clona el repo, cambia `data/days.example.json` y despliégalo. Sin configurar
nada más ya tienes un calendario funcionando.

> Idea inspirada en un calendario de adviento para product designers que circuló por LinkedIn.
> Aquí se toma la mecánica (puertas y ficha), con diseño propio.

---

## Cómo funciona

- **La portada** solo sabe el número y el estado de cada puerta (abierta, hoy, cerrada).
- **Al abrir una puerta**, el navegador pide `/api/days/N`. Si ese día aún no ha llegado, el
  servidor responde `403` sin datos. Así ni el HTML ni el JavaScript contienen apps futuras.
- **Con Supabase configurado**, las apps llegan por el formulario "Propón tu app". Cada propuesta
  envía un correo al administrador con dos enlaces firmados, Aprobar y Descartar; al aprobar, la app
  ocupa la siguiente puerta libre a partir de mañana.
- **Los días sin app aprobada** muestran una app de respaldo (filas con `status = 'backup'`).
- **Cada mañana** un cron avisa al creador de que su puerta se ha abierto.

## Requisitos

- Node 22 o superior
- pnpm 11

## Empezar en local

```bash
pnpm install
pnpm dev
```

Abre http://localhost:4321. Para ver cómo se ve otro día, pon `CALENDAR_FAKE_TODAY=2026-12-07` en
`.env.local` (solo funciona en desarrollo).

Tests y comprobación de tipos:

```bash
pnpm test
pnpm check
```

## Tu propio calendario (modo plantilla)

1. Haz un fork o clona el repo.
2. Edita `data/days.example.json`: una entrada por día con la app, su descripción y su autor.
3. Cambia `CALENDAR_YEAR` si no es 2026 y los textos de `src/components/Calendar.astro`.
4. Despliega en Vercel (o en cualquier hosting con servidor Node; no vale un hosting estático,
   porque el bloqueo por fecha se hace en el servidor).

## Con propuestas de la comunidad

Necesitas Supabase, Resend y, para el antispam, Cloudflare Turnstile. Todas las variables están
explicadas en [`.env.example`](.env.example).

1. Crea un proyecto en Supabase y aplica [`supabase/migrations/`](supabase/migrations/) (crea la
   tabla `submissions` con RLS activado y el bucket `uploads`).
2. Rellena las variables en `.env.local` y en Vercel.
3. Para fijar una app a mano (por ejemplo, la del día 1) o añadir apps de respaldo, inserta filas
   directamente en Supabase:

   ```sql
   insert into submissions (status, day, app_name, app_url, description, author_name, author_email, consent_at)
   values ('approved', 1, 'Nombre', 'https://…', 'Qué hace y para quién.', 'Autor', 'autor@…', now());

   insert into submissions (status, app_name, app_url, description, author_name, author_email, consent_at)
   values ('backup', 'App de respaldo', 'https://…', 'Qué hace.', 'Autor', 'autor@…', now());
   ```

4. Para revisar antes de tiempo, abre `/?preview=<PREVIEW_TOKEN>`; `/?preview=off` para salir.

## Estructura

```
src/
├── pages/            → portada, /dia/N (enlace compartible), /revisar y las rutas /api
├── components/       → Calendar, DayDialog (la ficha), SubmitForm, Layout
├── scripts/          → JS de cliente: puertas, ficha y formulario
├── lib/              → fechas, asignación, firmas, validación, correo y acceso a datos
└── styles/           → tokens del diseño
data/days.example.json → las 24 apps del modo plantilla
supabase/migrations/   → esquema SQL
tests/unit/            → Vitest
docs/                  → PRD, diseño y arquitectura
```

## Contribuir

Las reglas para trabajar en el repo (también para agentes de código) están en
[`AGENTS.md`](AGENTS.md); qué se construye y por qué, en [`docs/prd.md`](docs/prd.md).

## Estado

En desarrollo, para lanzarlo el 1 de diciembre de 2026.

## Licencia

MIT. Ver [LICENSE](LICENSE).
