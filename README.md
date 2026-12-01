# Adviento Con Criterio

**Comparte y descubre apps hechas por gente como tú: una puerta al día, del 1 al 24 de diciembre.**

[adviento.concriterio.blog](https://adviento.concriterio.blog) · [Comparte tu app](https://adviento.concriterio.blog/comparte) · [Newsletter Con Criterio](https://www.concriterio.blog)

![Portada del calendario: 24 puertas, la de hoy en violeta](docs/screenshots/portada.png)

Un calendario de adviento con 24 apps hechas por la comunidad. Cada puerta se abre en su día (hora
de Madrid) y detrás hay una ficha con la app, una captura, quién la ha hecho y un pequeño reto para
probarla. Las puertas futuras no se pueden espiar: su contenido no sale del servidor hasta que llega
su fecha.

**¿Quieres el tuyo?** Clona el repo, cambia `data/days.example.json` y despliégalo. Sin configurar
nada más ya tienes un calendario funcionando.

> La idea es de [Product Design Advent](https://martalu-ui.github.io/designer-advent-calendar/), el
> calendario de adviento para product designers de [Marta Cano](https://www.linkedin.com/in/marta-cano-product/).
> Aquí se toma la mecánica de puertas y ficha, con diseño propio.

---

## Cómo se ve

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/ficha.png" alt="Ficha de la puerta 1 con la app, la captura y quién la ha hecho"></td>
    <td width="32%"><img src="docs/screenshots/movil.png" alt="El calendario en el móvil, con las 24 puertas en cuatro columnas"></td>
  </tr>
  <tr>
    <td><sub>La ficha de cada día: la app, su captura, quién la ha hecho y sus redes.</sub></td>
    <td><sub>En el móvil caben las 24 puertas.</sub></td>
  </tr>
</table>

![Formulario Comparte tu app, con el enlace primero y el botón Comprobar](docs/screenshots/comparte.png)

<sub>«Comparte tu app»: se pega el enlace y «Comprobar» rellena el nombre, la descripción y la imagen desde la web.</sub>

---

## Cómo funciona

- **La portada** solo sabe el número y el estado de cada puerta (abierta, hoy o cerrada).
- **Al abrir una puerta**, el navegador pide `/api/days/N`. Si ese día aún no ha llegado, el servidor
  responde `403` sin datos, así que ni el HTML ni el JavaScript contienen apps futuras.
- **Las propuestas** llegan por `/comparte`. Al pegar el enlace, el servidor lee los metadatos de la
  web (nombre, descripción y `og:image`); la imagen también se puede subir y se recorta sola a 16:9.
- **La aprobación** llega por correo con dos enlaces firmados, Aprobar y Descartar. Al aprobar, la app
  ocupa la siguiente puerta libre a partir de mañana y su imagen se copia al almacenamiento propio.
- **Los días sin app aprobada** muestran una app de respaldo.
- **Cada mañana** un cron avisa al creador de que su puerta se ha abierto.
- **Antispam** con Cloudflare Turnstile, que se verifica siempre en el servidor.

## Stack

Astro 7 (modo servidor) · TypeScript · Supabase (Postgres y Storage) · Resend · Cloudflare
Turnstile · Vercel. Sin framework de cliente: la cuadrícula, la ficha y el formulario son JS
sin dependencias.

## Requisitos

- Node 22 o superior
- pnpm 11

## Empezar en local

```bash
pnpm install
pnpm dev
```

Abre http://localhost:4321. Para ver otro día, pon `CALENDAR_FAKE_TODAY=2026-12-07` en `.env.local`
(solo funciona en desarrollo).

```bash
pnpm test    # tests unitarios (Vitest)
pnpm check   # tipos
```

## Tu propio calendario

### Sin base de datos

1. Haz un fork o clona el repo.
2. Edita `data/days.example.json`: una entrada por día con la app, su descripción y su autor.
3. Cambia `CALENDAR_YEAR` si no es 2026, y los textos y enlaces de marca en `src/site.config.ts`.
4. Regenera las imágenes para compartir con `scripts/og/render.sh` (edita antes `scripts/og/og.html`).
5. Despliega en Vercel o en cualquier hosting con servidor Node. Un hosting estático no vale, porque
   el bloqueo por fecha se hace en el servidor.

### Con propuestas de la comunidad

Necesitas Supabase, Resend y Cloudflare Turnstile. Todas las variables están explicadas en
[`.env.example`](.env.example).

1. Crea un proyecto en Supabase y aplica [`supabase/migrations/`](supabase/migrations/). Crea la
   tabla `submissions` con RLS activado y el bucket `uploads`.
2. Rellena las variables en `.env.local` y en tu hosting.
3. Para fijar una app a mano (por ejemplo, la del día 1) o añadir apps de respaldo, inserta filas en
   Supabase:

   ```sql
   insert into submissions (status, day, app_name, app_url, description, author_name, author_email)
   values ('approved', 1, 'Nombre', 'https://…', 'Qué hace y para quién.', 'Autor', 'autor@…');

   insert into submissions (status, app_name, app_url, description, author_name, author_email)
   values ('backup', 'App de respaldo', 'https://…', 'Qué hace.', 'Autor', 'autor@…');
   ```

4. Para revisar antes de tiempo, abre `/?preview=<PREVIEW_TOKEN>`; `/?preview=off` para salir.

## Estructura

```
src/
├── pages/            → portada, /comparte, /dia/N, /revisar, robots.txt, sitemap.xml y /api
├── components/       → Calendar, DayDialog (la ficha), SubmitForm, SiteFooter, Faq, Layout
├── scripts/          → JS de cliente: puertas, ficha, formulario y Turnstile
├── lib/              → fechas, asignación, firmas, validación, metadatos, correo, SEO y datos
├── styles/           → tokens del diseño
└── site.config.ts    → textos y enlaces de marca
data/days.example.json → las 24 apps del modo sin base de datos
supabase/              → configuración y migraciones
scripts/og/            → generador de las imágenes para compartir
tests/unit/            → Vitest
docs/                  → PRD, arquitectura, diseño, modelo de datos y testing
```

## Contribuir

Las reglas para trabajar en el repo (también para agentes de código) están en
[`AGENTS.md`](AGENTS.md); qué se construye y por qué, en [`docs/prd.md`](docs/prd.md).

## Autor

Hecho por Pol Marzà para [Con Criterio](https://www.concriterio.blog), una newsletter sobre construir
productos digitales con inteligencia artificial.

## Licencia

MIT. Ver [LICENSE](LICENSE).
