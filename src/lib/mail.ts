import type { Config } from './config';
import { site } from '../site.config';
import { signReview } from './sign';
import type { Submission } from './types';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function send(config: Config, to: string, subject: string, html: string): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: config.mailFrom, to: [to], subject, html }),
  });
  if (!res.ok) throw new Error(`Resend respondió ${res.status}: ${await res.text()}`);
}

// En móvil (Gmail, Apple Mail…) se quitan el marco gris y los márgenes para aprovechar el ancho.
// Las reglas van en <head> con !important porque tienen que ganar a los estilos en línea.
const mobileCss = `@media only screen and (max-width:600px){
.em-body{padding:0!important;background:#FFFFFF!important}
.em-card{border-radius:0!important;padding:24px 20px!important}
.em-box{border-radius:0!important;margin-left:-20px!important;margin-right:-20px!important;padding:22px 20px!important}
}`;

const wrap = (inner: string) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${mobileCss}</style></head>
<body class="em-body" style="margin:0;padding:24px;background:#E8E4DF;font-family:Helvetica,Arial,sans-serif;color:#1A1815">
<div class="em-card" style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:28px">${inner}
<p style="margin:28px 0 0;font-size:13px;color:#6E6862">con<strong>criterio</strong>.blog · Adviento 2026</p></div></body></html>`;

const button = (href: string, label: string, primary: boolean) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 26px;border-radius:100px;font-weight:700;text-decoration:none;${
    primary ? 'background:#5B47E6;color:#FFFFFF' : 'background:#FFFFFF;color:#1A1815;border:1px solid #1A1815'
  }">${label}</a>`;

/** Correo a Pol con la propuesta y los enlaces firmados para aprobar o descartar (M-06). */
export async function sendReviewEmail(config: Config, s: Submission, nextDay: number | null) {
  const link = (action: 'approve' | 'reject') => {
    const params = new URLSearchParams({ id: s.id, action, sig: signReview(config.reviewSecret!, s.id, action) });
    return `${config.siteUrl}/revisar?${params}`;
  };
  const e = escapeHtml;
  const row = (k: string, v: string | null) =>
    v ? `<tr><td style="padding:4px 12px 4px 0;font-size:12px;color:#6E6862;vertical-align:top">${k}</td><td style="padding:4px 0;font-size:15px">${e(v)}</td></tr>` : '';
  const html = wrap(`
<p style="margin:0 0 8px;font-size:12px;letter-spacing:1.5px;color:#5B47E6;font-weight:700">NUEVA PROPUESTA</p>
<div style="background:#5B47E6;color:#FFFFFF;border-radius:14px;padding:20px;margin:0 0 18px">
  <p style="margin:0 0 8px;font-size:24px;font-weight:800">${e(s.appName)}</p>
  <p style="margin:0;font-size:15px;line-height:1.5;color:#F1EEFF">${e(s.description)}</p>
</div>
<table style="border-collapse:collapse;margin:0 0 18px">
  ${row('ENLACE', s.appUrl)}${row('CATEGORÍA', s.category)}${row('HECHA CON', s.madeWith)}${row('PRUÉBALA', s.tryIt)}
  ${row('CREADOR', `${s.authorName} · ${s.authorEmail}`)}${row('QUÉ HACE', s.authorRole)}
  ${row('LINKEDIN', s.linkedin)}${row('GITHUB', s.github)}${row('X', s.x)}${row('WEB', s.web)}
  ${row('CAPTURA', s.screenshotUrl ?? 'automática desde el enlace')}
</table>
<p style="margin:0 0 18px;font-size:16px;font-weight:700">${
    nextDay ? `Iría a la puerta ${nextDay}, el ${nextDay} de diciembre (la siguiente libre).` : 'Ya no quedan puertas libres.'
  }</p>
<p style="margin:0">${button(link('approve'), 'Aprobar', true)} &nbsp; ${button(link('reject'), 'Descartar', false)}</p>
<p style="margin:18px 0 0;font-size:13px;color:#6E6862">Para cambiar el día o corregir un texto, edita la fila en Supabase.</p>`);
  await send(config, config.adminEmail!, `Nueva propuesta: ${s.appName}`, html);
}

/** Aviso al creador el día que se abre su puerta (S-01), con una invitación a difundir el calendario. */
export function dayOpenEmail(config: Config, s: Submission): { subject: string; html: string } {
  const e = escapeHtml;
  const url = `${config.siteUrl}/dia/${s.day}`;
  const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  // Captura de la ficha con el botón de compartir resaltado (public/email/).
  const guideImage = `${config.siteUrl}/email/compartir-ficha.png`;
  const { author } = site;
  const authorLink = author.linkedin
    ? `<a href="${e(author.linkedin)}" style="color:#5B47E6;font-weight:700">${e(author.name)}</a>`
    : `<strong>${e(author.name)}</strong>`;
  const p = (text: string, extra = '') =>
    `<p style="margin:0 0 14px;font-size:16px;line-height:1.55${extra}">${text}</p>`;

  const html = wrap(`
<p style="margin:0 0 8px;font-size:12px;letter-spacing:1.5px;color:#5B47E6;font-weight:700">HOY SE COMPARTE TU PRODUCTO</p>
<p style="margin:0 0 12px;font-size:26px;font-weight:800;line-height:1.15">${e(s.appName)} está detrás de la puerta ${s.day}</p>
${p(`Hola ${e(s.authorName)}: desde hoy tu app está en el calendario de adviento de Con Criterio. Este enlace lleva directamente a su ficha:`)}
<p style="margin:0 0 8px">${button(url, 'Ver la ficha', true)}</p>
<p style="margin:0 0 28px;font-size:14px;color:#6E6862">${e(url)}</p>

<div class="em-box" style="background:#F3F0FF;border-radius:14px;padding:22px">
  <p style="margin:0 0 10px;font-size:20px;font-weight:800;line-height:1.2">Cómo hacer que la vea más gente</p>
  ${p('El calendario es un proyecto de la comunidad: no hay presupuesto ni anuncios detrás, y las visitas llegan de lo que compartimos entre todos.')}
  ${p(`Por eso te animamos a publicar hoy en LinkedIn sobre el calendario: cuenta que es una iniciativa de ${authorLink} en la que, del 1 al 24 de diciembre, se comparten 24 apps de la comunidad, y que hoy le toca a la tuya. Enlaza tu ficha para que quien entre la vea directamente.`)}
  ${p('Etiquétame en la publicación: me llegará el aviso y la compartiré en mi red. Así tu app llega a tu red y a la mía el mismo día.')}
  <p style="margin:6px 0 0">${button(shareUrl, 'Publicar en LinkedIn', true)}</p>
</div>

<p style="margin:28px 0 10px;font-size:20px;font-weight:800;line-height:1.2">Cómo compartir tu ficha</p>
<img src="${e(guideImage)}" width="504" alt="Ficha de ejemplo del calendario: arriba a la derecha, el botón «Compartir este día», señalado con una flecha" style="display:block;width:100%;max-width:504px;height:auto;border:1px solid #E8E4DF;border-radius:12px;margin:0 0 16px" />
<ol style="margin:0 0 4px;padding-left:22px;font-size:16px;line-height:1.55">
  <li style="margin:0 0 8px">Abre tu ficha: <a href="${e(url)}" style="color:#5B47E6;font-weight:700">${e(url)}</a></li>
  <li style="margin:0 0 8px">Arriba a la derecha, pulsa <strong>«Compartir este día»</strong>. En el móvil se abre el menú para compartir; en el ordenador, se copia el enlace.</li>
  <li style="margin:0">Pega el enlace en tu publicación de LinkedIn y etiquétame.</li>
</ol>

<p style="margin:24px 0 0;font-size:16px;line-height:1.55">¡Gracias por formar parte!</p>`);
  return { subject: `Hoy se comparte tu producto: ${s.appName}`, html };
}

export async function sendDayOpenEmail(config: Config, s: Submission) {
  const { subject, html } = dayOpenEmail(config, s);
  await send(config, s.authorEmail, subject, html);
}
