// Comportamiento de la portada: abrir puertas, pintar la ficha y enviar el formulario.

interface SocialLink {
  label: string;
  url: string;
}
interface DayApp {
  day: number;
  name: string;
  url: string;
  description: string;
  category?: string;
  madeWith?: string;
  tryIt?: string;
  screenshot?: string;
  author: { name: string; role?: string; avatar?: string; links: SocialLink[] };
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
const isHttp = (value?: string) => !!value && /^https?:\/\//i.test(value);

const dialog = document.getElementById('day-dialog') as HTMLDialogElement | null;
const message = document.getElementById('door-message');
let lastDoor: HTMLButtonElement | null = null;
let openDay: number | null = null;

function field<T extends HTMLElement = HTMLElement>(name: string): T {
  return dialog!.querySelector(`[data-field="${name}"]`) as T;
}
function row(name: string): HTMLElement {
  return dialog!.querySelector(`[data-row="${name}"]`) as HTMLElement;
}
function setText(name: string, value: string | undefined) {
  field(name).textContent = value ?? '';
}

function showStatus(text: string | null) {
  const status = field('status');
  const body = field('body');
  status.hidden = text === null;
  status.textContent = text ?? '';
  body.hidden = text !== null;
  row('tryIt').hidden = true;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

function fill(app: DayApp) {
  showStatus(null);
  setText('name', app.name);
  setText('description', app.description);
  setText('category', app.category);
  row('category').hidden = !app.category;
  setText('madeWith', app.madeWith);
  row('madeWith').hidden = !app.madeWith;
  setText('date', `${app.day} dic 2026`);
  setText('tryIt', app.tryIt);
  row('tryIt').hidden = !app.tryIt;

  const link = field<HTMLAnchorElement>('url');
  if (isHttp(app.url)) link.href = app.url;
  link.setAttribute('aria-label', `Abrir ${app.name} en una pestaña nueva`);

  const shot = field<HTMLImageElement>('screenshot');
  shot.alt = `Captura de ${app.name}`;
  const hasShot = isHttp(app.screenshot);
  shot.parentElement!.hidden = !hasShot;
  if (hasShot) shot.src = app.screenshot!;
  else shot.removeAttribute('src');

  setText('authorName', app.author.name);
  setText('authorRole', app.author.role);
  const avatar = field<HTMLImageElement>('avatar');
  const hasAvatar = isHttp(app.author.avatar);
  avatar.hidden = !hasAvatar;
  if (hasAvatar) {
    avatar.src = app.author.avatar!;
    avatar.alt = `Foto de ${app.author.name}`;
  }
  setText('initials', hasAvatar ? '' : initials(app.author.name));

  const links = field('links');
  links.replaceChildren(
    ...app.author.links
      .filter((l) => isHttp(l.url))
      .map((l) => {
        const a = document.createElement('a');
        a.href = l.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `${l.label} ↗`;
        return a;
      }),
  );
}

async function openDoor(door: HTMLButtonElement) {
  if (!dialog) return;
  const day = Number(door.dataset.day);
  lastDoor = door;
  openDay = day;
  setText('pill', `Día ${pad(day)} · diciembre`);
  showStatus('Abriendo la puerta…');

  const request = fetch(`/api/days/${day}`, { headers: { Accept: 'application/json' } });
  if (!reduceMotion) {
    door.classList.add('opening');
    await new Promise((r) => setTimeout(r, 380));
    door.classList.remove('opening');
  }
  if (!dialog.open) dialog.showModal();
  history.replaceState(null, '', `/dia/${day}`);

  try {
    const res = await request;
    if (openDay !== day) return;
    if (res.ok) fill((await res.json()) as DayApp);
    else if (res.status === 403) showStatus('Esta puerta todavía está cerrada.');
    else if (res.status === 404) showStatus('Esta puerta aún no tiene app. Vuelve en un rato.');
    else showStatus('No hemos podido abrir la puerta. Prueba otra vez.');
  } catch {
    showStatus('Sin conexión. Prueba otra vez en un momento.');
  }
}

function closedDoor(door: HTMLButtonElement) {
  const day = Number(door.dataset.day);
  const until = Number(door.dataset.until);
  if (message) {
    message.textContent = `La puerta ${day} se abre el ${day} de diciembre, dentro de ${until} ${
      until === 1 ? 'día' : 'días'
    }.`;
  }
  if (!reduceMotion) {
    door.classList.remove('shake');
    void door.offsetWidth;
    door.classList.add('shake');
  }
}

document.getElementById('doors')?.addEventListener('click', (event) => {
  const door = (event.target as HTMLElement).closest<HTMLButtonElement>('button.door');
  if (!door) return;
  if (door.dataset.state === 'closed') closedDoor(door);
  else void openDoor(door);
});

if (dialog) {
  dialog.addEventListener('close', () => {
    openDay = null;
    history.replaceState(null, '', '/');
    document.title = 'Adviento Con Criterio · 24 apps de la comunidad';
    lastDoor?.focus();
  });
  // Clic fuera de la ficha (en el fondo) la cierra.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.querySelector('[data-action="close"]')?.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-action="share"]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget as HTMLButtonElement;
    const url = `${location.origin}/dia/${openDay}`;
    const title = field('name').textContent ?? 'Adviento Con Criterio';
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        const original = button.textContent;
        button.textContent = 'Enlace copiado';
        setTimeout(() => (button.textContent = original), 1800);
      }
    } catch {
      // El usuario canceló el diálogo de compartir.
    }
  });
}

// /dia/N abre directamente esa puerta.
const initial = Number(document.getElementById('doors')?.dataset.initialDay);
if (initial) {
  const door = document.querySelector<HTMLButtonElement>(`button.door[data-day="${initial}"]`);
  if (door && door.dataset.state !== 'closed') void openDoor(door);
  else if (door) closedDoor(door);
}

// ─── Formulario "Propón tu app" ────────────────────────────────────────────
const form = document.getElementById('submit-form') as HTMLFormElement | null;

function clearErrors() {
  form!.querySelectorAll('.field-error').forEach((el) => el.remove());
  form!.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  const general = form!.querySelector<HTMLElement>('[data-error-for="form"]')!;
  general.hidden = true;
}

function showErrors(errors: Record<string, string>) {
  let first: HTMLElement | null = null;
  for (const [name, text] of Object.entries(errors)) {
    const input = form!.querySelector<HTMLInputElement>(`[name="${name}"]`);
    const id = `err-${name}`;
    const note = document.createElement('span');
    note.className = 'field-error';
    note.id = id;
    note.textContent = text;
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', id);
      (input.closest('.field') ?? input.parentElement)!.append(note);
      first ??= input;
    } else {
      const general = form!.querySelector<HTMLElement>('[data-error-for="form"]')!;
      general.textContent = text;
      general.hidden = false;
      first ??= general;
    }
  }
  first?.focus();
}

if (form) {
  const description = form.querySelector<HTMLTextAreaElement>('#description');
  const counter = form.querySelector<HTMLElement>('[data-count-for="description"]');
  description?.addEventListener('input', () => {
    if (counter) counter.textContent = `${description.value.length}/${description.maxLength}`;
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    button.disabled = true;
    button.textContent = 'Enviando…';
    try {
      const res = await fetch('/api/submit', { method: 'POST', body: new FormData(form) });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        errors?: Record<string, string>;
        error?: string;
      };
      if (res.ok && data.ok) {
        form.reset();
        if (counter) counter.textContent = `0/${description?.maxLength ?? 240}`;
        const done = document.getElementById('submit-done');
        if (done) {
          done.hidden = false;
          done.focus();
        }
      } else if (data.errors) {
        showErrors(data.errors);
      } else {
        showErrors({ form: data.error ?? 'No se ha podido enviar. Inténtalo en un rato.' });
      }
    } catch {
      showErrors({ form: 'Sin conexión. Inténtalo en un momento.' });
    } finally {
      button.disabled = false;
      button.textContent = 'Enviar propuesta';
      // Turnstile: un token solo vale una vez.
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
    }
  });
}
