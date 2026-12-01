import { describe, expect, it } from 'vitest';
import { safeEqual, signReview, verifyReview } from '../../src/lib/sign';

describe('enlaces firmados de revisión', () => {
  const secret = 'secreto-de-prueba';
  const id = '7c0e2c1e-0000-4000-8000-000000000000';

  it('acepta la firma correcta', () => {
    expect(verifyReview(secret, id, 'approve', signReview(secret, id, 'approve'))).toBe(true);
  });
  it('rechaza la firma de otra acción', () => {
    expect(verifyReview(secret, id, 'approve', signReview(secret, id, 'reject'))).toBe(false);
  });
  it('rechaza la firma de otra propuesta', () => {
    expect(verifyReview(secret, 'otro-id', 'approve', signReview(secret, id, 'approve'))).toBe(false);
  });
  it('rechaza acciones desconocidas y firmas manipuladas', () => {
    expect(verifyReview(secret, id, 'delete', signReview(secret, id, 'approve'))).toBe(false);
    expect(verifyReview(secret, id, 'approve', 'xxx')).toBe(false);
  });
  it('safeEqual falla con valores vacíos', () => {
    expect(safeEqual(undefined, undefined)).toBe(false);
    expect(safeEqual('a', 'a')).toBe(true);
  });
});
