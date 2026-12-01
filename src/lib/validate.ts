import type { SubmissionInput } from './types';

// Orden alfabético, "Otra" al final. Cambiar o añadir no requiere migración:
// la columna es texto libre y solo se valida al recibir el formulario.
export const CATEGORIES = [
  'Aprendizaje',
  'Comunidad y redes',
  'Creatividad',
  'Datos y visualización',
  'Diseño',
  'Escritura y contenido',
  'Finanzas',
  'Herramienta para devs',
  'Hogar y vida diaria',
  'IA y automatización',
  'Juego',
  'Marketing y negocio',
  'Música y audio',
  'Portfolio',
  'Productividad',
  'Salud y bienestar',
  'Viajes',
  'Otra',
] as const;

export const LIMITS = {
  appName: 60,
  description: 240,
  tryIt: 160,
  madeWith: 80,
  authorName: 60,
  authorRole: 80,
} as const;

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export type FieldErrors = Partial<Record<string, string>>;

/** true si es una URL http(s) bien formada. */
export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Devuelve la URL solo si es http(s); para pintar enlaces sin riesgo. */
export function safeUrl(value: string | null | undefined): string | undefined {
  return value && isHttpUrl(value) ? value : undefined;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

/** Valida los campos de texto del formulario. Las imágenes se validan aparte. */
export function validateSubmission(form: FormData): {
  data: SubmissionInput | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const appName = text(form, 'appName');
  const appUrl = text(form, 'appUrl');
  const description = text(form, 'description');
  const category = text(form, 'category');
  const madeWith = text(form, 'madeWith');
  const tryIt = text(form, 'tryIt');
  const screenshotUrl = text(form, 'screenshotUrl');
  const authorName = text(form, 'authorName');
  const authorEmail = text(form, 'authorEmail');
  const authorRole = text(form, 'authorRole');
  const links = {
    linkedin: text(form, 'linkedin'),
    github: text(form, 'github'),
    web: text(form, 'web'),
    x: text(form, 'x'),
  };

  if (!appName) errors.appName = 'Dinos cómo se llama la app.';
  else if (appName.length > LIMITS.appName) errors.appName = `Máximo ${LIMITS.appName} caracteres.`;

  if (!appUrl) errors.appUrl = 'Falta el enlace a la app.';
  else if (!isHttpUrl(appUrl)) errors.appUrl = 'Pon el enlace completo, empezando por https://';

  if (description.length < 10) errors.description = 'Cuéntalo en una o dos frases.';
  else if (description.length > LIMITS.description)
    errors.description = `Máximo ${LIMITS.description} caracteres.`;

  if (category && !(CATEGORIES as readonly string[]).includes(category))
    errors.category = 'Elige una categoría de la lista.';

  if (madeWith.length > LIMITS.madeWith) errors.madeWith = `Máximo ${LIMITS.madeWith} caracteres.`;
  if (tryIt.length > LIMITS.tryIt) errors.tryIt = `Máximo ${LIMITS.tryIt} caracteres.`;

  if (!authorName) errors.authorName = 'Falta tu nombre.';
  else if (authorName.length > LIMITS.authorName)
    errors.authorName = `Máximo ${LIMITS.authorName} caracteres.`;

  if (!EMAIL.test(authorEmail)) errors.authorEmail = 'Revisa el email.';
  if (authorRole.length > LIMITS.authorRole)
    errors.authorRole = `Máximo ${LIMITS.authorRole} caracteres.`;

  for (const [key, value] of Object.entries(links)) {
    if (value && !isHttpUrl(value)) errors[key] = 'Pon el enlace completo, empezando por https://';
  }

  if (screenshotUrl && (!isHttpUrl(screenshotUrl) || screenshotUrl.length > 2048))
    errors.screenshot = 'No hemos podido usar esa imagen. Sube una desde tu ordenador.';

  if (form.get('consent') !== 'on')
    errors.consent = 'Necesitamos tu permiso para publicar estos datos.';

  if (Object.keys(errors).length > 0) return { data: null, errors };

  const orNull = (v: string) => (v ? v : null);
  return {
    data: {
      appName,
      appUrl,
      description,
      category: orNull(category),
      madeWith: orNull(madeWith),
      tryIt: orNull(tryIt),
      screenshotUrl: orNull(screenshotUrl),
      authorName,
      authorEmail,
      authorRole: orNull(authorRole),
      linkedin: orNull(links.linkedin),
      github: orNull(links.github),
      web: orNull(links.web),
      x: orNull(links.x),
    },
    errors,
  };
}

/** Valida una imagen opcional. Devuelve el mensaje de error o null. */
export function validateImage(file: FormDataEntryValue | null): string | null {
  if (!file || typeof file === 'string' || file.size === 0) return null;
  if (!IMAGE_TYPES.includes(file.type)) return 'Sube una imagen PNG, JPG, WEBP o GIF.';
  if (file.size > MAX_IMAGE_BYTES) return 'La imagen pesa más de 2 MB.';
  return null;
}

/**
 * Tipo real de una imagen según sus primeros bytes. El tipo que declara el navegador
 * no es fiable: así nadie sube otra cosa disfrazada de imagen.
 */
export function sniffImageType(bytes: ArrayBuffer): string | null {
  const b = new Uint8Array(bytes.slice(0, 12));
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (ascii(0, 4) === 'GIF8') return 'image/gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}
