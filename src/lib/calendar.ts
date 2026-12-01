// Reglas de fecha del calendario. Todo es puro: recibe "ahora" y devuelve estados,
// así se prueba sin reloj real.

export const DOORS = 24;

export type DoorState = 'open' | 'today' | 'closed';

export interface DateParts {
  y: number;
  m: number;
  d: number;
}

/** Fecha de calendario (año, mes, día) de un instante en una zona horaria. */
export function dateInTz(now: Date, tz: string): DateParts {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

/** Parsea "AAAA-MM-DD" (para simular un día en local). */
export function parseDate(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

/**
 * Puerta "actual" para una fecha:
 * 0 antes de diciembre del año del calendario, 1..24 en esos días,
 * 25 del 25 de diciembre en adelante (todas abiertas, ninguna es "hoy").
 */
export function currentDoor(date: DateParts, year: number): number {
  if (date.y < year || (date.y === year && date.m < 12)) return 0;
  if (date.y > year) return DOORS + 1;
  return Math.min(date.d, DOORS + 1);
}

export function doorState(n: number, current: number): DoorState {
  if (n < current) return 'open';
  if (n === current) return 'today';
  return 'closed';
}

export function isDoorOpen(n: number, current: number): boolean {
  return Number.isInteger(n) && n >= 1 && n <= DOORS && n <= current;
}

/** Días que faltan para que se abra la puerta n (0 si ya está abierta). */
export function daysUntil(n: number, current: number): number {
  return Math.max(0, n - current);
}

export function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}
