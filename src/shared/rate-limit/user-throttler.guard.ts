import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

import { resolveRateLimitTracker } from './resolve-rate-limit-tracker.util';

@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, unknown>): Promise<string> {
    return Promise.resolve(
      resolveRateLimitTracker(req as unknown as Request),
    );
  }
}
