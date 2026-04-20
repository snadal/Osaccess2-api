import { AESNodeCryptor } from './aes-node-encryptor.lib';

describe('AESNodeCryptor', () => {
  const cryptor = new AESNodeCryptor();

  // ── constructor ──────────────────────────────────────────────────────────

  it('instantiates with the default password', () => {
    expect(() => new AESNodeCryptor()).not.toThrow();
  });

  it('instantiates with a custom password', () => {
    expect(() => new AESNodeCryptor('my-custom-password')).not.toThrow();
  });

  it('throws when password is not a string', () => {
    expect(() => new AESNodeCryptor(123 as any)).toThrow(
      'Password must be a string.',
    );
  });

  // ── encrypt ──────────────────────────────────────────────────────────────

  it('returns a non-empty base64 string', () => {
    const result = cryptor.encrypt('hello world');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    // Base64 characters only
    expect(result).toMatch(/^[A-Za-z0-9+/]+=*$/);
  });

  it('produces different ciphertexts for different inputs', () => {
    const a = cryptor.encrypt('aaa');
    const b = cryptor.encrypt('bbb');
    expect(a).not.toBe(b);
  });

  // ── decrypt ──────────────────────────────────────────────────────────────

  it('round-trips: decrypt(encrypt(x)) === x', () => {
    const plaintext = 'hotel-data-test-string';
    const encrypted = cryptor.encrypt(plaintext);
    const decrypted = cryptor.decrypt(encrypted);
    expect(decrypted).toBe(plaintext);
  });

  it('round-trips with special characters', () => {
    const plaintext = 'abc123!@#';
    expect(cryptor.decrypt(cryptor.encrypt(plaintext))).toBe(plaintext);
  });

  it('round-trips with an empty string', () => {
    const plaintext = '';
    expect(cryptor.decrypt(cryptor.encrypt(plaintext))).toBe(plaintext);
  });

  it('throws on invalid base64 ciphertext', () => {
    expect(() => cryptor.decrypt('not-valid-base64!!!')).toThrow(
      'Decryption failed.',
    );
  });

  // ── key isolation ─────────────────────────────────────────────────────────

  it('cannot decrypt with a different password', () => {
    const cryptorA = new AESNodeCryptor('password-a');
    const cryptorB = new AESNodeCryptor('password-b');
    const encrypted = cryptorA.encrypt('secret');
    expect(() => cryptorB.decrypt(encrypted)).toThrow();
  });
});
