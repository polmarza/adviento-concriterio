import type { AstroCookies } from 'astro';
import { currentDoor, dateInTz, parseDate } from './calendar';
import type { Config } from './config';
import { safeEqual } from './sign';

export const PREVIEW_COOKIE = 'adviento_preview';

/** Puerta actual según la hora de Madrid (o la fecha simulada en local). */
export function currentDoorNow(config: Config, now: Date = new Date()): number {
  const simulated = config.fakeToday ? parseDate(config.fakeToday) : null;
  return currentDoor(simulated ?? dateInTz(now, config.tz), config.year);
}

/** true si quien pide tiene la cookie de vista previa con el token correcto. */
export function hasPreview(config: Config, cookies: AstroCookies): boolean {
  return safeEqual(cookies.get(PREVIEW_COOKIE)?.value, config.previewToken);
}
