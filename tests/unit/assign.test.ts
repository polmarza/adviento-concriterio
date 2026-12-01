import { describe, expect, it } from 'vitest';
import { nextFreeDay, pickBackup } from '../../src/lib/assign';

describe('nextFreeDay', () => {
  it('asigna a partir de mañana, nunca a una puerta ya abierta', () => {
    expect(nextFreeDay([], 1)).toBe(2);
    expect(nextFreeDay([], 7)).toBe(8);
  });
  it('salta los días ocupados', () => {
    expect(nextFreeDay([2, 3, 5], 1)).toBe(4);
  });
  it('antes de diciembre empieza por el día 1', () => {
    expect(nextFreeDay([], 0)).toBe(1);
  });
  it('devuelve null si no queda ninguna', () => {
    expect(nextFreeDay([23, 24], 22)).toBeNull();
    expect(nextFreeDay([], 24)).toBeNull();
  });
});

describe('pickBackup', () => {
  it('es determinista y rota por los respaldos', () => {
    const backups = ['a', 'b', 'c'];
    expect(pickBackup(1, backups)).toBe('a');
    expect(pickBackup(4, backups)).toBe('a');
    expect(pickBackup(5, backups)).toBe('b');
  });
  it('null sin respaldos', () => {
    expect(pickBackup(3, [])).toBeNull();
  });
});
