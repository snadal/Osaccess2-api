import { OmnitecEncryptor } from './omnitec-encryptor.lib';

describe('OmnitecEncryptor', () => {
  // ── encrypt ──────────────────────────────────────────────────────────────

  it('returns a non-empty string', () => {
    const result = OmnitecEncryptor.encrypt('hello');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('produces a string of the same byte length as the input', () => {
    // XOR + hex + CODEC substitution: each input byte → 2 hex chars → 2 output chars
    const input = 'abcdef';
    const result = OmnitecEncryptor.encrypt(input);
    expect(result.length).toBe(input.length * 2);
  });

  it('produces different ciphertexts for different inputs', () => {
    const a = OmnitecEncryptor.encrypt('input-one');
    const b = OmnitecEncryptor.encrypt('input-two');
    expect(a).not.toBe(b);
  });

  it('encrypts an empty string to an empty string', () => {
    expect(OmnitecEncryptor.encrypt('')).toBe('');
  });

  // ── decrypt ──────────────────────────────────────────────────────────────

  it('round-trips: decrypt(encrypt(x)) === x', () => {
    const plaintext = '6c7ff7b444da';
    const encrypted = OmnitecEncryptor.encrypt(plaintext);
    const decrypted = OmnitecEncryptor.decrypt(encrypted);
    expect(decrypted).toBe(plaintext);
  });

  it('round-trips for a numeric string', () => {
    const plaintext = '0111111111111111';
    expect(OmnitecEncryptor.decrypt(OmnitecEncryptor.encrypt(plaintext))).toBe(
      plaintext,
    );
  });

  it('round-trips for hotel-info style strings', () => {
    const plaintext = 'ABCDEF123456';
    expect(OmnitecEncryptor.decrypt(OmnitecEncryptor.encrypt(plaintext))).toBe(
      plaintext,
    );
  });

  it('throws when cipher length is odd', () => {
    expect(() => OmnitecEncryptor.decrypt('ABC')).toThrow(
      'The cipher does not have the expected format',
    );
  });

  // ── helper methods ────────────────────────────────────────────────────────

  it('stringToArrayBytes returns a Buffer from ASCII text', () => {
    const buf = OmnitecEncryptor.stringToArrayBytes('AB');
    expect(buf).toBeInstanceOf(Buffer);
    expect(buf[0]).toBe(65); // 'A'
    expect(buf[1]).toBe(66); // 'B'
  });

  it('arrayBytesToString inverts stringToArrayBytes', () => {
    const original = 'hello';
    const buf = OmnitecEncryptor.stringToArrayBytes(original);
    expect(OmnitecEncryptor.arrayBytesToString(buf)).toBe(original);
  });
});
