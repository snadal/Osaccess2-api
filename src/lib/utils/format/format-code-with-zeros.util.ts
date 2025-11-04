/**
 * Converts a number by adding leading zeros to complete the specified number of digits
 * @param digits - Total number of digits the result should have
 * @param code - Number to convert
 * @returns String with the code formatted with leading zeros
 * @example
 * formatCodeWithZeros(5, 101) // "00101"
 * formatCodeWithZeros(3, 42) // "042"
 * formatCodeWithZeros(2, 7) // "07"
 */
export function formatCodeWithZeros(digits: number, code: number): string {
  if (digits <= 0) {
    throw new Error('The number of digits must be greater than 0');
  }

  if (code < 0) {
    throw new Error('The code cannot be negative');
  }

  // Convert the number to string and use padStart to add leading zeros
  return code.toString().padStart(digits, '0');
}
