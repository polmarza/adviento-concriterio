import { describe, expect, it } from 'vitest';
import { currentDoor, dateInTz, daysUntil, doorState, isDoorOpen } from '../../src/lib/calendar';

describe('currentDoor', () => {
  it('es 0 antes de diciembre del año del calendario', () => {
    expect(currentDoor({ y: 2026, m: 11, d: 30 }, 2026)).toBe(0);
    expect(currentDoor({ y: 2025, m: 12, d: 10 }, 2026)).toBe(0);
  });
  it('coincide con el día de diciembre', () => {
    expect(currentDoor({ y: 2026, m: 12, d: 1 }, 2026)).toBe(1);
    expect(currentDoor({ y: 2026, m: 12, d: 24 }, 2026)).toBe(24);
  });
  it('a partir del 25 todas abiertas y ninguna es hoy', () => {
    expect(currentDoor({ y: 2026, m: 12, d: 25 }, 2026)).toBe(25);
    expect(currentDoor({ y: 2027, m: 1, d: 3 }, 2026)).toBe(25);
    expect(doorState(24, 25)).toBe('open');
  });
});

describe('dateInTz (Europe/Madrid)', () => {
  it('a las 23:30 UTC del 30 de noviembre ya es 1 de diciembre en Madrid', () => {
    expect(dateInTz(new Date('2026-11-30T23:30:00Z'), 'Europe/Madrid')).toEqual({ y: 2026, m: 12, d: 1 });
  });
  it('a las 22:59 UTC del 30 de noviembre aún es 30 de noviembre en Madrid', () => {
    expect(dateInTz(new Date('2026-11-30T22:59:00Z'), 'Europe/Madrid')).toEqual({ y: 2026, m: 11, d: 30 });
  });
});

describe('estado de las puertas', () => {
  it('pasadas abiertas, hoy, futuras cerradas', () => {
    expect(doorState(3, 7)).toBe('open');
    expect(doorState(7, 7)).toBe('today');
    expect(doorState(8, 7)).toBe('closed');
  });
  it('isDoorOpen rechaza días fuera de rango y futuros', () => {
    expect(isDoorOpen(7, 7)).toBe(true);
    expect(isDoorOpen(8, 7)).toBe(false);
    expect(isDoorOpen(0, 25)).toBe(false);
    expect(isDoorOpen(25, 25)).toBe(false);
    expect(isDoorOpen(2.5, 25)).toBe(false);
  });
  it('daysUntil', () => {
    expect(daysUntil(12, 7)).toBe(5);
    expect(daysUntil(3, 7)).toBe(0);
  });
});
