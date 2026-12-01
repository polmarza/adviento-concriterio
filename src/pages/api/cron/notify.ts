import type { APIRoute } from 'astro';
import { DOORS } from '../../../lib/calendar';
import { currentDoorNow } from '../../../lib/clock';
import { getConfig } from '../../../lib/config';
import { sendDayOpenEmail } from '../../../lib/mail';
import { getSubmissionRepo } from '../../../lib/repo';
import { safeEqual } from '../../../lib/sign';

// Lo llama Vercel Cron a las 00:05 de Madrid: avisa al autor de la app de hoy (S-01).
export const GET: APIRoute = async ({ request }) => {
  const config = getConfig();
  const auth = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!safeEqual(auth, config.cronSecret)) return new Response('No autorizado', { status: 401 });

  const repo = getSubmissionRepo();
  if (!repo || !config.resendKey) return Response.json({ skipped: 'sin base de datos o correo' });

  const day = currentDoorNow(config);
  if (day < 1 || day > DOORS) return Response.json({ skipped: 'fuera de diciembre' });

  const sent: string[] = [];
  for (const submission of await repo.pendingNotifications(day)) {
    await sendDayOpenEmail(config, submission);
    await repo.markNotified(submission.id);
    sent.push(submission.id);
  }
  return Response.json({ day, sent: sent.length });
};
