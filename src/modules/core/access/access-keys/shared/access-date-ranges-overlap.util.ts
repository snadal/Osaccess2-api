/**
 * Returns true when two validity windows overlap (inclusive boundaries).
 */
export function accessDateRangesOverlap(
  firstFrom: Date,
  firstTo: Date,
  secondFrom: Date,
  secondTo: Date,
): boolean {
  return firstFrom <= secondTo && firstTo >= secondFrom;
}
