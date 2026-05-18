/** Random alphanumeric password (base36, 8 chars, uppercase). */
export function generateRandomPassword(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}
