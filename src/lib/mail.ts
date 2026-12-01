import type { Config } from './config';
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

const wrap = (inner: string) => `<!doctype html><html lang="es"><body style="margin:0;padding:24px;background:#E8E4DF;font-family:Helvetica,Arial,sans-serif;color:#1A1815">
<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:28px">${inner}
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

/** Aviso al creador el día que se abre su puerta (S-01). */
export async function sendDayOpenEmail(config: Config, s: Submission) {
  const url = `${config.siteUrl}/dia/${s.day}`;
  const html = wrap(`
<p style="margin:0 0 8px;font-size:12px;letter-spacing:1.5px;color:#5B47E6;font-weight:700">HOY SE ABRE TU PUERTA</p>
<p style="margin:0 0 12px;font-size:26px;font-weight:800;line-height:1.15">${escapeHtml(s.appName)} está en la puerta ${s.day}</p>
<p style="margin:0 0 20px;font-size:16px;line-height:1.5">Hola ${escapeHtml(s.authorName)}: desde hoy tu app está en el calendario de adviento de Con Criterio. Si la compartes, este enlace abre directamente tu ficha:</p>
<p style="margin:0 0 20px">${button(url, 'Ver mi puerta', true)}</p>
<p style="margin:0;font-size:14px;color:#6E6862">${escapeHtml(url)}</p>`);
  await send(config, s.authorEmail, `Hoy se abre tu puerta: ${s.appName}`, html);
}
