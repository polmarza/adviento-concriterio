# Product Requirements Document (PRD)

<!-- Fuente de verdad sobre qué construimos y por qué.
     Actualizar este archivo cuando cambie el alcance, las funcionalidades o el usuario objetivo.
     Si algo se mueve a "fuera de alcance", no borrar: mover a la sección correspondiente. -->

---

## Resumen ejecutivo

Calendario de adviento de Con Criterio: 24 puertas, del 1 al 24 de diciembre de 2026, y detrás de
cada una una aplicación hecha por alguien de la comunidad. Cada puerta solo se abre en su día (hora
de Madrid); al abrirla aparece una ficha con la app, su descripción, una captura, el enlace, quién la
ha hecho y sus redes.

Las apps no están elegidas de antemano: llegan por un formulario público que se anuncia en el post de
LinkedIn del 1 de diciembre y en el footer de la web. Pol aprueba cada propuesta desde un correo, sin
panel de administración, y la app aprobada ocupa la siguiente puerta libre.

El código vive en un repositorio público para que cualquiera pueda clonarlo y montar su propio
calendario. Se publica en un subdominio de Con Criterio (p. ej. `adviento.concriterio.blog`).

---

## Problema que resuelve

- Mucha gente de la comunidad construye apps (a menudo con IA) y no tiene escaparate donde enseñarlas.
- Quien sigue a Con Criterio quiere descubrir proyectos reales de otros, no listas genéricas.
- Montar un calendario así a mano cada año (y que no se cuele lo que viene) es más trabajo del que parece.

---

## Usuario objetivo

- **Visitante:** sigue a Con Criterio en LinkedIn/Substack. Entra cada día a abrir la puerta nueva y
  probar la app. Quiere la sorpresa: no debe poder ver puertas futuras.
- **Creador:** ha hecho una app y quiere que se vea. Rellena el formulario y, cuando le toca, comparte
  su día en redes.
- **Pol (administrador):** quiere aprobar o descartar propuestas desde el móvil, en un clic, y
  corregir cosas sin montar un backoffice.
- **Quien clona el repo:** quiere su propio calendario con sus datos, sin depender de los servicios de
  Pol.

---

## Funcionalidades core (MoSCoW)

### MUST
- **[M-01] Cuadrícula de 24 puertas** — Dado cualquier visitante, cuando carga la portada, entonces ve
  24 puertas numeradas (fecha y número, nunca el nombre de la app) con tres estados visibles: abierta,
  hoy y cerrada.
- **[M-02] Bloqueo por fecha en servidor** — Dado el día N aún no llegado en Europe/Madrid, cuando se
  pide `/api/days/N`, entonces responde 403 sin ningún dato de la app.
  *Negativo:* el HTML y el JS de la portada no contienen nombres ni URLs de apps de puertas cerradas.
- **[M-03] Ficha en modal** — Dada una puerta abierta con app asignada, cuando se hace clic, entonces se
  abre un modal con nombre, descripción, captura, enlace a la app, autor con foto y enlaces sociales,
  categoría y un "pruébala haciendo…" opcional. Se cierra con el botón, con Esc o clic fuera.
- **[M-04] Puerta de respaldo** — Dado un día abierto sin app aprobada asignada, cuando se abre su
  puerta, entonces se muestra la app de respaldo configurada (nunca una ficha vacía).
- **[M-05] Formulario de propuesta** (página `/comparte`, enlazada desde un banner bajo el calendario) — Dado un visitante, cuando envía el formulario con los campos
  obligatorios y el consentimiento marcado, entonces ve una confirmación y la propuesta queda como
  `pendiente`.
  *Negativo:* sin consentimiento, sin URL válida o sin pasar la protección antispam, no se guarda nada
  y se muestra el error junto al campo.
- **[M-06] Aprobación por correo** — Dada una propuesta nueva, cuando se guarda, entonces llega un
  correo a Pol con la ficha y dos enlaces firmados (Aprobar / Descartar). Al aprobar, la app se asigna
  a la siguiente puerta libre y se muestra a qué día ha ido.
  *Negativo:* un enlace con firma inválida o ya usado no cambia nada.
- **[M-07] Modo plantilla** — Dado un clon del repo sin variables de entorno, cuando se arranca, entonces
  el calendario funciona con `data/days.example.json` y el formulario se oculta.
- **[M-08] Vista previa privada** — Dado `?preview=<token>` correcto, cuando se carga la portada,
  entonces todas las puertas se pueden abrir, para revisar antes de su fecha.

### SHOULD
- **[S-01] Aviso al creador** — Dada una app asignada al día N, cuando llega el día N, entonces su autor
  recibe un correo "hoy se abre tu puerta" con el enlace para compartir.
- **[S-02] Enlace compartible por día** — Dado un día abierto, cuando se comparte `/dia/N`, entonces la
  vista previa de LinkedIn muestra la app de ese día; si está cerrado, una imagen genérica.
- **[S-03] Cuenta atrás** — Dada una puerta cerrada, cuando se hace clic, entonces se indica cuánto falta
  para que se abra, sin revelar contenido.
- **[S-04] Captura automática** — Dada una propuesta sin captura subida, cuando se aprueba, entonces se
  genera una a partir de la URL de la app.

- **[S-05] Rellenar desde el enlace** — Dado el formulario, cuando el creador pega el enlace de su
  app y pulsa "Comprobar", entonces el nombre y la descripción se rellenan con los metadatos de la
  web y se pueden editar.
  *Negativo:* si la web no responde, no es HTML o apunta a una dirección interna, se avisa de que hay
  que rellenarlos a mano y no se sobrescribe nada que el creador haya escrito.

- **[S-06] Captación para la newsletter** — Dado cualquier visitante, cuando llega al final de la
  portada o de `/comparte`, entonces ve un banner de Con Criterio con el botón "Suscríbete" a
  `concriterio.blog/subscribe` (con UTM `adviento`) y un crédito a la idea original con el enlace
  al repo.

### COULD
- **[C-01] Progreso del visitante** — puertas ya vistas marcadas en su navegador.
- **[C-02] Archivo** — tras el 24 de diciembre, todas las puertas abiertas como recopilatorio.

### WON'T (esta versión)
- Panel de administración propio (Supabase hace de panel).
- Cuentas de usuario, votos o comentarios.
- Más de una app por día.
- Varios idiomas.

---

## Flujos de usuario principales

**Visitante:** entra desde el post, ve las 24 puertas y la de hoy destacada; abre la de hoy y las
anteriores, lee la ficha y abre la app en otra pestaña. Las cerradas solo dicen cuánto falta.

**Creador:** pulsa "Propón tu app" (footer o enlace del post), rellena el formulario y recibe la
confirmación en pantalla. Cuando su puerta se abre, recibe un correo para compartirla.

**Pol:** recibe un correo por propuesta, pulsa Aprobar o Descartar; la página de confirmación le dice
en qué día ha quedado. Para reordenar o corregir, edita la tabla en Supabase.

---

## Requisitos no funcionales

- Zona horaria de referencia: Europe/Madrid. La puerta N se abre el N de diciembre a las 00:00.
- Ningún dato de una puerta cerrada sale del servidor (salvo con token de vista previa).
- Diseño con la marca Con Criterio; usable en móvil (la mayoría llega desde LinkedIn).
- Accesible: puertas y modal navegables con teclado, foco atrapado en el modal, contraste AA.
- Datos personales de los creadores: consentimiento explícito; el email nunca se publica.
- Antispam en el formulario.

---

## Fuera de alcance (explícito)

- Copiar el diseño punto de cruz del calendario que sirvió de inspiración: se toma la idea, no el estilo.
- Moderación automática de contenido: la decide Pol a mano.
- Pagos o patrocinios.
