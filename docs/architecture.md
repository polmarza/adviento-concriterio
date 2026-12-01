# Arquitectura técnica

<!-- Documento vivo. Actualizar cada vez que cambie el stack, la estructura de carpetas
     o cualquier decisión técnica relevante.
     Los cambios deben registrarse también en changelog/. -->

---

## Stack seleccionado

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| Framework | Astro 5 + TypeScript, `output: 'server'` | Página casi estática con poco JS (la cuadrícula y el modal son vanilla), y rutas de servidor para el bloqueo por fecha y el formulario sin montar un backend aparte |
| Base de datos | Supabase (Postgres + Storage) | Guarda propuestas y asignaciones; su editor de tablas hace de panel de administración; Storage para capturas y avatares subidos |
| Autenticación | Ninguna de usuarios. Enlaces firmados con HMAC para aprobar/descartar y token para la vista previa | No hay cuentas: el único "administrador" actúa desde su correo |
| Estilos | CSS propio con tokens (`src/styles/tokens.css`) | Pocos componentes, marca muy definida; sin dependencias de estilos |
| Email | Resend | Correo de aprobación a Pol y aviso al creador |
| Antispam | Cloudflare Turnstile | Gratis, sin fricción, verificación en servidor |
| Capturas | Subida opcional; si no, Microlink (`api.microlink.io`) al aprobar | Evita pedir una imagen obligatoria y no revela nada antes de tiempo |
| Despliegue | Vercel (`@astrojs/vercel`) + subdominio `adviento.concriterio.blog` | Despliegue directo desde GitHub, Vercel Cron para el aviso diario |
| Analítica | Vercel Web Analytics (`@vercel/analytics`) | Sin cookies, así que no necesita banner de consentimiento; se activa en el panel de Vercel |
| Tests | Vitest (lógica) + Playwright (flujos en localhost) | Las reglas de fecha y asignación son lógica pura y se prueban sin navegador |

---

## Diagrama de componentes

```mermaid
graph TD
  V[Navegador] -->|GET /| Page[Página Astro: 24 puertas, estado sin datos]
  V -->|GET /api/days/N| Days[API días]
  V -->|POST /api/submit| Submit[API propuestas]
  Days --> Clock[Reloj Europe/Madrid + token preview]
  Days --> Repo[Repositorio de datos]
  Repo -->|con SUPABASE_*| DB[(Supabase Postgres)]
  Repo -->|sin variables| JSON[data/days.example.json]
  Submit --> TS[Turnstile siteverify]
  Submit --> DB
  Submit --> Storage[Supabase Storage]
  Submit --> Resend[Resend: correo a Pol]
  Pol[Correo de Pol] -->|GET /api/review?id&action&sig| Review[API revisión]
  Review --> DB
  Cron[Vercel Cron 23:00 UTC] --> Notify[/api/cron/notify] --> Resend
```

**La regla central:** la página `/` solo conoce, para cada puerta, su número y su estado
(abierta / hoy / cerrada), calculados en el servidor. El contenido de una puerta solo se obtiene
de `/api/days/N`, que devuelve 403 si el día no ha llegado. Así ni el HTML ni el JS contienen
apps futuras.

---

## Estructura de carpetas

```
src/
├── pages/
│   ├── index.astro              → Calendario (cabecera, cuadrícula, formulario, footer)
│   ├── dia/[n].astro            → Enlace compartible por día con metadatos OG (S-02)
│   └── api/
│       ├── days/[n].ts          → Ficha de un día, con bloqueo por fecha (M-02)
│       ├── submit.ts            → Recibe el formulario (M-05)
│       ├── review.ts            → Aprobar / descartar desde el correo (M-06)
│       └── cron/notify.ts       → Aviso al creador del día (S-01)
├── components/                  → Door, DayModal, SubmitForm, Header, Footer (.astro)
├── scripts/                     → JS de cliente: apertura de puertas, modal, formulario
├── lib/
│   ├── calendar.ts              → Fechas en Europe/Madrid, estado de cada puerta (puro, testeado)
│   ├── assign.ts                → Siguiente puerta libre y respaldo (puro, testeado)
│   ├── sign.ts                  → Firma HMAC de enlaces
│   ├── repo/                    → Acceso a datos: supabase.ts y json.ts con la misma interfaz
│   ├── mail.ts                  → Plantillas y envío con Resend
│   └── config.ts                → Lectura de variables y detección de modo plantilla
├── styles/tokens.css            → Tokens del design system
data/days.example.json           → 24 apps de ejemplo para quien clona el repo (M-07)
supabase/migrations/             → Esquema SQL
tests/                           → unit/ (Vitest) y e2e/ (Playwright)
```

---

## Estrategia de autenticación

- **Visitantes:** sin autenticación.
- **Aprobación:** el correo a Pol lleva `/api/review?id=<uuid>&action=approve|reject&sig=<hmac>`,
  con `sig = HMAC-SHA256(REVIEW_SECRET, id + action)`. La ruta comprueba la firma con comparación
  en tiempo constante y solo actúa si la propuesta sigue `pendiente` (un enlace usado no cambia
  nada). Al abrir el enlace se muestra una página de confirmación con un botón (POST), para que los
  escáneres de enlaces de los clientes de correo no aprueben por su cuenta.
- **Vista previa:** `?preview=<PREVIEW_TOKEN>` guarda una cookie httpOnly; con ella `/api/days/N`
  ignora la fecha.
- **Supabase:** solo se usa desde el servidor con la `service_role`; la tabla tiene RLS activado y
  ninguna política pública, así que la clave anónima no lee nada.

---

## Integraciones externas

- **Supabase:** tabla `submissions` y bucket `uploads`. Solo desde rutas de servidor.
- **Resend:** `POST /emails` desde `lib/mail.ts`. Remitente `adviento@ad.concriterio.blog`: el subdominio
  `ad.` es solo para correo, porque `adviento.` apunta a la web en Vercel.
- **Turnstile:** widget con render explícito y acción `submit` en `/comparte`; `siteverify` en
  `api/submit.ts` antes de guardar nada. Exige `success`, la acción `submit` y un `hostname` de
  `TURNSTILE_HOSTNAMES` (producción: `adviento.concriterio.blog`, nunca `localhost`). Falla cerrado
  si está configurado a medias, sin dominios o si siteverify no responde. Tras cada envío se
  reinicia el widget por su ID, porque cada token vale una sola vez.
- **Imagen de la app:** el formulario usa la `og:image` de la web (detectada al comprobar el
  enlace) o una subida por el creador, recortada en el navegador a 16:9 (1600×900, JPEG). Al
  aprobar, el servidor copia la imagen al bucket `uploads` para no depender de la web original;
  si no hay ninguna, copia una captura de Microlink (`api.microlink.io`, 1280×720). Si la copia
  falla, la ficha usa la URL original o la captura de Microlink en directo.
- **Avatar:** recortado en el navegador a cuadrado de 400×400.
- **Metadatos del enlace (`/api/metadata`):** el servidor descarga la web de la app para leer
  `og:site_name`/`<title>` y `og:description`. Salvaguardas contra SSRF: solo http(s) en puertos
  80/443, resuelve el DNS y rechaza IPs privadas o reservadas en cada redirección (máx. 3),
  6 s de tiempo máximo, 512 KB y solo `text/html`. Queda un resquicio teórico de *DNS rebinding*
  entre la comprobación y la petición; aceptable aquí porque solo se devuelven dos textos.
- **Vercel Cron:** `vercel.json` llama a `/api/cron/notify` a diario con `CRON_SECRET`.
- **Vercel Web Analytics:** `<Analytics />` en `Layout.astro`. En producción carga
  `/_vercel/insights/script.js` (mismo dominio) y cuenta visitas sin cookies. Solo mide si está
  activado en el panel del proyecto; en local o en otro hosting no envía nada útil y se puede quitar.

Variables (todas opcionales; sin `SUPABASE_URL` el proyecto arranca en modo plantilla):
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `MAIL_FROM`, `ADMIN_EMAIL`,
`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `REVIEW_SECRET`, `PREVIEW_TOKEN`, `CRON_SECRET`,
`PUBLIC_SITE_URL`, `CALENDAR_YEAR`, `CALENDAR_TZ` (por defecto `Europe/Madrid`).

---

## MCPs del proyecto

| Servidor | Alcance | Para qué se usa | Variables necesarias |
|----------|---------|-----------------|----------------------|
| supabase | project (`.mcp.json`) | Crear el proyecto, aplicar la migración, revisar y editar propuestas | — (OAuth vía `/mcp`) |
| resend | project (`.mcp.json`) | Verificar el dominio, crear la API key y enviar correos de prueba | — (OAuth vía `/mcp`) |
| vercel | user (ya conectado) | Revisar despliegues y logs | — (OAuth) |

Supabase y Resend usan sus servidores oficiales alojados (`https://mcp.supabase.com/mcp`,
`https://mcp.resend.com/mcp`), registrados con `claude mcp add --scope project --transport http`.
No llevan claves en el repo: cada persona se autentica con OAuth la primera vez.
Fuentes: supabase.com/docs/guides/getting-started/mcp y resend.com/docs/knowledge-base/mcp-server.
Cuando exista el proyecto de Supabase, se puede acotar el servidor añadiendo
`?project_ref=<id>` a la URL.

---

## Estrategia de despliegue

- `main` → producción en Vercel (`adviento.concriterio.blog`). Ramas → previews de Vercel.
- Variables de entorno configuradas en el panel de Vercel; en local, `.env.local`.
- **Quién despliega:** Pol. El agente deja preparado el proyecto de Vercel, las variables listadas y
  el registro DNS (`CNAME adviento → cname.vercel-dns.com`); Pol conecta el repo y pulsa desplegar.
- La migración de Supabase la aplica Pol o el agente con su confirmación expresa.

---

## Decisiones técnicas relevantes

### 2026-12-01 — El contenido solo sale por una API con bloqueo por fecha
**Contexto:** el repo será público y la sorpresa es el producto.
**Opciones consideradas:** ocultar en cliente; publicar un archivo por día con una GitHub Action;
API con comprobación en servidor.
**Decisión:** API en servidor + datos reales fuera del repo (Supabase).
**Consecuencias:** quien clona necesita un servidor (Vercel o `astro dev`), no un hosting estático puro.

### 2026-12-01 — Asignación a la "siguiente puerta libre"
**Contexto:** las apps llegan por orden de aprobación y no hay lista previa.
**Decisión:** al aprobar, se asigna el día más bajo ≥ mañana sin app aprobada. Los días ya abiertos
no se tocan para no cambiar una puerta que la gente ya ha visto. Pol puede reordenar editando `day`.
**Consecuencias:** hace falta un índice único en `day` para evitar dos aprobaciones al mismo día.

### 2026-12-01 — Astro en vez de Next.js
**Contexto:** una página, un modal y cuatro rutas de servidor.
**Decisión:** Astro, con JS de cliente mínimo.
**Consecuencias:** sin React; si algún día crece la interactividad, se añade una isla.
