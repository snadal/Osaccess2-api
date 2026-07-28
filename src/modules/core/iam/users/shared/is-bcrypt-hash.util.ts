/**
 * Valida formato de hash bcrypt (OSA1 LoopBack/bcryptjs y OSA2 Node bcrypt).
 * Usado en migración para aceptar $2a$/$2b$/$2y$ y rechazar plaintext.
 * Ejemplo: $2a$10$qvN3RZH/vJQXgy579V0BPOVoNgZnA06OonatPprV0AKhr4rNQ.lIC
 */
const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

export function isBcryptHash(value: string): boolean {
  return BCRYPT_HASH_REGEX.test(value);
}
