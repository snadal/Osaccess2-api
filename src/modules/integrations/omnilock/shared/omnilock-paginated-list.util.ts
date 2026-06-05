/**
 * Omnilock list endpoints sometimes return `list` at the root and sometimes under `data`.
 */
export function extractOmnilockPaginatedList<T>(
  payload: Record<string, unknown> | null | undefined,
): T[] {
  if (!payload || typeof payload !== 'object') {
    return [];
  }

  const rootList = payload.list;
  if (Array.isArray(rootList)) {
    return rootList as T[];
  }

  const nested = payload.data;
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    const nestedList = (nested as Record<string, unknown>).list;
    if (Array.isArray(nestedList)) {
      return nestedList as T[];
    }
  }

  return [];
}
