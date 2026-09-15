import { HttpException } from '@nestjs/common';

/**
 * Detects Omnilock responses that mean the remote lock no longer exists
 * (zombie OSA2 externalId). Matches mapped i18n / errmsg text because the
 * HTTP client throws BadRequestException without preserving errcode.
 */
const MISSING_LOCK_MESSAGE_PATTERNS = [
  /invalid\s*lock\s*id/i,
  /invalid\s*lockid/i,
  /lock\s*(does\s*not|doesn't)\s*exist/i,
  /lock\s*not\s*exist/i,
  /not\s*exists?\s*lock/i,
  /lock\s*not\s*found/i,
];

export function isOmnilockLockMissingError(error: unknown): boolean {
  const message = extractErrorMessage(error);
  if (!message) {
    return false;
  }

  return MISSING_LOCK_MESSAGE_PATTERNS.some(pattern => pattern.test(message));
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof HttpException) {
    const response = error.getResponse();
    if (typeof response === 'string') {
      return response;
    }
    if (response && typeof response === 'object') {
      const message = (response as { message?: string | string[] }).message;
      if (Array.isArray(message)) {
        return message.join('; ');
      }
      if (typeof message === 'string') {
        return message;
      }
    }
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return '';
}
