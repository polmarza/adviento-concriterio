import { DOORS } from './calendar';

/**
 * Siguiente puerta libre para una app recién aprobada: el día más bajo a partir de
 * mañana que no tenga ya una app aprobada. Las puertas abiertas (incluida la de hoy)
 * no se tocan, para no cambiar algo que la gente ya ha visto.
 * Devuelve null si no queda ninguna.
 */
export function nextFreeDay(taken: Iterable<number>, current: number): number | null {
  const busy = new Set(taken);
  for (let day = Math.max(1, current + 1); day <= DOORS; day++) {
    if (!busy.has(day)) return day;
  }
  return null;
}

/**
 * App de respaldo para un día sin app aprobada. Es determinista: el mismo día
 * siempre muestra la misma, para que no cambie entre visitas.
 */
export function pickBackup<T>(day: number, backups: readonly T[]): T | null {
  if (backups.length === 0) return null;
  return backups[(day - 1) % backups.length] ?? null;
}
