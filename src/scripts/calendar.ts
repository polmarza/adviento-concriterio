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

// ─── Formulario "Comparte tu app" ──────────────────────────────────────────
interface TurnstileApi {
  render: (el: HTMLElement, options: { sitekey: string; action: string; language?: string }) => string;
  reset: (id: string) => void;
}
const turnstileApi = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;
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
  const updateCounter = () => {
    if (counter && description) counter.textContent = `${description.value.length}/${description.maxLength}`;
  };
  description?.addEventListener('input', updateCounter);

  // Enlace primero: "Comprobar" lee el nombre y la descripción de la web (S-05).
  const urlInput = form.querySelector<HTMLInputElement>('#appUrl')!;
  const nameInput = form.querySelector<HTMLInputElement>('#appName')!;
  const checkButton = form.querySelector<HTMLButtonElement>('#check-url');
  const urlStatus = form.querySelector<HTMLElement>('#url-status')!;
  const autofilled = { name: '', description: '' };

  const setUrlStatus = (text: string, tone?: 'ok' | 'ko') => {
    urlStatus.textContent = text;
    if (tone) urlStatus.dataset.tone = tone;
    else delete urlStatus.dataset.tone;
  };
  // Solo sustituye lo que está vacío o lo que rellenamos nosotros antes.
  const fillIfUntouched = (input: HTMLInputElement | HTMLTextAreaElement, value: string, key: 'name' | 'description') => {
    if (!value) return false;
    if (input.value.trim() !== '' && input.value !== autofilled[key]) return false;
    input.value = value;
    autofilled[key] = value;
    return true;
  };

  const checkUrl = async () => {
    const url = urlInput.value.trim();
    if (!/^https?:\/\/\S+\.\S+/i.test(url)) {
      setUrlStatus('Pon el enlace completo, empezando por https://', 'ko');
      urlInput.focus();
      return;
    }
    if (checkButton) {
      checkButton.disabled = true;
      checkButton.textContent = 'Comprobando…';
    }
    setUrlStatus('Leyendo la página…');
    try {
      const res = await fetch('/api/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        name?: string;
        description?: string;
        image?: string;
      };
      if (res.ok) {
        const filled: string[] = [];
        if (fillIfUntouched(nameInput, data.name ?? '', 'name')) filled.push('el nombre');
        if (description && fillIfUntouched(description, data.description ?? '', 'description'))
          filled.push('la descripción');
        if (useRemoteImage(data.image)) filled.push('la imagen');
        updateCounter();
        const list = filled.length > 1 ? `${filled.slice(0, -1).join(', ')} y ${filled.at(-1)}` : filled[0];
        setUrlStatus(
          list ? `✓ Enlace correcto. Hemos rellenado ${list}: cámbialo si quieres.` : '✓ Enlace correcto.',
          'ok',
        );
      } else if (res.status === 422) {
        setUrlStatus('Pon el enlace completo, empezando por https://', 'ko');
      } else {
        setUrlStatus('No hemos podido leer la página. Rellena el nombre y la descripción a mano.', 'ko');
      }
    } catch {
      setUrlStatus('Sin conexión. Rellena el nombre y la descripción a mano.', 'ko');
    } finally {
      if (checkButton) {
        checkButton.disabled = false;
        checkButton.textContent = 'Comprobar';
      }
    }
  };

  // ─── Imágenes: og:image o subida con recorte automático ──────────────────
  const shotInput = form.querySelector<HTMLInputElement>('#screenshot')!;
  const shotUrlInput = form.querySelector<HTMLInputElement>('#screenshotUrl')!;
  const shotPreview = form.querySelector<HTMLImageElement>('#shot-preview')!;
  const shotEmpty = form.querySelector<HTMLElement>('#shot-empty')!;
  const shotClear = form.querySelector<HTMLButtonElement>('#shot-clear')!;
  const avatarInput = form.querySelector<HTMLInputElement>('#avatar')!;
  const avatarPreview = form.querySelector<HTMLImageElement>('#avatar-preview')!;
  const avatarEmpty = form.querySelector<HTMLElement>('#avatar-empty')!;
  const avatarClear = form.querySelector<HTMLButtonElement>('#avatar-clear')!;
  let shotObjectUrl = '';
  let avatarObjectUrl = '';

  const showShot = (src: string | null) => {
    shotPreview.hidden = !src;
    shotEmpty.hidden = !!src;
    shotClear.hidden = !src;
    if (src) shotPreview.src = src;
    else shotPreview.removeAttribute('src');
  };
  const showAvatar = (src: string | null) => {
    avatarPreview.hidden = !src;
    avatarEmpty.hidden = !!src;
    avatarClear.hidden = !src;
    if (src) avatarPreview.src = src;
    else avatarPreview.removeAttribute('src');
  };

  /** Recorta la imagen al centro con la proporción pedida y la reduce. */
  const cropImage = async (file: File, width: number, height: number): Promise<File> => {
    const bitmap = await createImageBitmap(file);
    const target = width / height;
    let sw = bitmap.width;
    let sh = bitmap.height;
    if (sw / sh > target) sw = Math.round(sh * target);
    else sh = Math.round(sw / target);
    const sx = Math.round((bitmap.width - sw) / 2);
    const sy = Math.round((bitmap.height - sh) / 2);
    const scale = Math.min(1, width / sw);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(sw * scale);
    canvas.height = Math.round(sh * scale);
    canvas.getContext('2d')!.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  };

  const replaceFile = (input: HTMLInputElement, file: File) => {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
  };

  const handleUpload = async (
    input: HTMLInputElement,
    size: [number, number],
    show: (src: string | null) => void,
    previous: string,
  ): Promise<string> => {
    const file = input.files?.[0];
    if (!file) return previous;
    if (!file.type.startsWith('image/')) {
      input.value = '';
      return previous;
    }
    let result = file;
    try {
      result = await cropImage(file, size[0], size[1]);
      replaceFile(input, result);
    } catch {
      // Si el navegador no puede recortarla, se sube tal cual.
    }
    if (previous) URL.revokeObjectURL(previous);
    const url = URL.createObjectURL(result);
    show(url);
    return url;
  };

  shotInput.addEventListener('change', async () => {
    shotUrlInput.value = '';
    shotObjectUrl = await handleUpload(shotInput, [1600, 900], showShot, shotObjectUrl);
  });
  shotClear.addEventListener('click', () => {
    shotInput.value = '';
    shotUrlInput.value = '';
    showShot(null);
  });
  avatarInput.addEventListener('change', async () => {
    avatarObjectUrl = await handleUpload(avatarInput, [400, 400], showAvatar, avatarObjectUrl);
  });
  avatarClear.addEventListener('click', () => {
    avatarInput.value = '';
    showAvatar(null);
  });

  /** Usa la og:image si el creador no ha subido una propia. */
  const useRemoteImage = (url: string | undefined) => {
    if (!url || shotInput.files?.length) return false;
    shotUrlInput.value = url;
    showShot(url);
    return true;
  };
  shotPreview.addEventListener('error', () => {
    // La og:image no carga: mejor sin imagen que con una rota.
    if (shotUrlInput.value) {
      shotUrlInput.value = '';
      showShot(null);
    }
  });

  // ─── Turnstile (render explícito para poder reiniciarlo por su ID) ─────────
  const turnstileBox = form.querySelector<HTMLElement>('#turnstile-widget');
  let turnstileWidgetId: string | null = null;
  const renderTurnstile = (attempt = 0) => {
    if (!turnstileBox) return;
    const api = turnstileApi();
    if (!api) {
      if (attempt < 100) setTimeout(() => renderTurnstile(attempt + 1), 150);
      return;
    }
    turnstileWidgetId = api.render(turnstileBox, {
      sitekey: turnstileBox.dataset.sitekey!,
      action: turnstileBox.dataset.action!,
      language: 'es',
    });
  };
  renderTurnstile();

  checkButton?.addEventListener('click', () => void checkUrl());
  urlInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      void checkUrl();
    }
  });
  urlInput.addEventListener('input', () => setUrlStatus(''));

  // Confirmación antes de enviar: varias personas lo mandaban sin querer (p. ej. con Enter).
  const confirmDialog = document.getElementById('confirm-submit') as HTMLDialogElement | null;
  const askConfirm = (): Promise<boolean> => {
    if (!confirmDialog?.showModal) return Promise.resolve(true);
    const data = new FormData(form);
    for (const dd of confirmDialog.querySelectorAll<HTMLElement>('[data-confirm]')) {
      const value = String(data.get(dd.dataset.confirm!) ?? '').trim();
      dd.textContent = value || '—';
    }
    confirmDialog.returnValue = '';
    confirmDialog.showModal();
    return new Promise((resolve) => {
      confirmDialog.addEventListener('close', () => resolve(confirmDialog.returnValue === 'confirm'), {
        once: true,
      });
    });
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();
    if (!(await askConfirm())) return;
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
        updateCounter();
        setUrlStatus('');
        autofilled.name = autofilled.description = '';
        shotUrlInput.value = '';
        showShot(null);
        showAvatar(null);
        // Página de agradecimiento, con botones para compartir la iniciativa.
        window.location.assign('/comparte/gracias');
        return;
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
      // Turnstile: un token solo vale una vez; se reinicia este widget para reintentar.
      if (turnstileWidgetId !== null) turnstileApi()?.reset(turnstileWidgetId);
    }
  });
}
