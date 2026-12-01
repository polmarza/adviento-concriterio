import type { APIRoute } from 'astro';
import { currentDoorNow } from '../../lib/clock';
import { nextFreeDay } from '../../lib/assign';
import { getConfig } from '../../lib/config';
import { sendReviewEmail } from '../../lib/mail';
import { getSubmissionRepo, type UploadedFile } from '../../lib/repo';
import { verifyTurnstile } from '../../lib/turnstile';
import { sniffImageType, validateImage, validateSubmission } from '../../lib/validate';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/** Lee la imagen y usa su tipo real (por sus bytes). null = no es una imagen válida. */
async function toUpload(entry: FormDataEntryValue | null): Promise<UploadedFile | undefined | null> {
  if (!entry || typeof entry === 'string' || entry.size === 0) return undefined;
  const bytes = await entry.arrayBuffer();
  const type = sniffImageType(bytes);
  return type ? { bytes, type } : null;
}

// Recibe el formulario "Propón tu app" (M-05) y avisa a Pol por correo (M-06).
export const POST: APIRoute = async ({ request, clientAddress }) => {
  const config = getConfig();
  const repo = getSubmissionRepo();
  if (!config.canSubmit || !repo) {
    return json({ error: 'Las propuestas no están activadas en este calendario.' }, 503);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'No se pudo leer el formulario.' }, 400);
  }

  // Campo trampa: los bots lo rellenan, las personas no lo ven.
  if (typeof form.get('website') === 'string' && form.get('website') !== '') {
    return json({ ok: true });
  }

  const { data, errors } = validateSubmission(form);
  const screenshotError = validateImage(form.get('screenshot'));
  const avatarError = validateImage(form.get('avatar'));
  if (screenshotError) errors.screenshot = screenshotError;
  if (avatarError) errors.avatar = avatarError;
  const screenshot = screenshotError ? undefined : await toUpload(form.get('screenshot'));
  const avatar = avatarError ? undefined : await toUpload(form.get('avatar'));
  if (screenshot === null) errors.screenshot = 'Sube una imagen PNG, JPG, WEBP o GIF.';
  if (avatar === null) errors.avatar = 'Sube una imagen PNG, JPG, WEBP o GIF.';
  if (!data || Object.keys(errors).length > 0) return json({ errors }, 422);

  const human = await verifyTurnstile(config, form.get('cf-turnstile-response'), clientAddress);
  if (!human) return json({ errors: { turnstile: 'No hemos podido verificar que no eres un bot. Vuelve a intentarlo.' } }, 422);

  try {
    const id = await repo.createSubmission(data, {
      screenshot: screenshot ?? undefined,
      avatar: avatar ?? undefined,
    });
    const submission = await repo.getSubmission(id);
    if (submission) {
      // Día orientativo para el correo; el definitivo se fija al aprobar.
      const preview = nextFreeDay(await repo.takenDays(), currentDoorNow(config));
      await sendReviewEmail(config, submission, preview).catch((err) => {
        console.error('[submit] no se pudo enviar el correo de revisión', err);
      });
    }
    return json({ ok: true });
  } catch (err) {
    console.error('[submit] error guardando la propuesta', err);
    return json({ error: 'No se ha podido guardar la propuesta. Inténtalo en un rato.' }, 500);
  }
};
