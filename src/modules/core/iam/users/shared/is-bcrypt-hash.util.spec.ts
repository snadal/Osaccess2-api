import { isBcryptHash } from './is-bcrypt-hash.util';

describe('isBcryptHash', () => {
  it('accepts LoopBack / bcryptjs $2a$10 hashes', () => {
    expect(
      isBcryptHash(
        '$2a$10$qvN3RZH/vJQXgy579V0BPOVoNgZnA06OonatPprV0AKhr4rNQ.lIC',
      ),
    ).toBe(true);
  });

  it('accepts $2b$ hashes', () => {
    expect(
      isBcryptHash(
        '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
      ),
    ).toBe(true);
  });

  it('rejects plaintext and non-bcrypt strings', () => {
    expect(isBcryptHash('plaintext')).toBe(false);
    expect(isBcryptHash('$2a$10$short')).toBe(false);
    expect(isBcryptHash('')).toBe(false);
  });
});
