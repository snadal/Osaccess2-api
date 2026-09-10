/** Inclusive bounds for persisted Accept → persist duration (ms). */
export const CONFIRMATION_TIME_MS_MIN = 1;
export const CONFIRMATION_TIME_MS_MAX = 600_000;

/**
 * Client epoch of the operator Accept click → elapsed ms at persist time.
 * Returns null when the timestamp is missing, not finite, or out of bounds.
 */
export function resolveConfirmationTimeMs(
  acceptStartedAt?: number | null,
  nowMs: number = Date.now(),
): number | null {
  if (
    acceptStartedAt === null ||
    acceptStartedAt === undefined ||
    !Number.isFinite(acceptStartedAt) ||
    acceptStartedAt <= 0
  ) {
    return null;
  }

  const elapsed = nowMs - acceptStartedAt;
  if (
    !Number.isFinite(elapsed) ||
    elapsed < CONFIRMATION_TIME_MS_MIN ||
    elapsed > CONFIRMATION_TIME_MS_MAX
  ) {
    return null;
  }

  return Math.round(elapsed);
}
