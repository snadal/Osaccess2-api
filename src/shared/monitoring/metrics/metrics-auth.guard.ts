import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { metricsApiKey } from 'src/config';
import { timingSafeEqualString } from 'src/shared/common/utils/timing-safe-equal.util';

/**
 * Protects GET /metrics when METRICS_API_KEY is configured.
 * When METRICS_API_KEY is empty, the endpoint is public (no key required).
 * Accepts Authorization: Bearer <key> or x-metrics-api-key header.
 */
@Injectable()
export class MetricsAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (!metricsApiKey) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const providedKey = this.extractMetricsApiKey(request);

    if (!providedKey || !timingSafeEqualString(providedKey, metricsApiKey)) {
      throw new UnauthorizedException('Invalid metrics API key');
    }

    return true;
  }

  private extractMetricsApiKey(request: Request): string | undefined {
    const headerKey = request.headers['x-metrics-api-key'];
    if (typeof headerKey === 'string' && headerKey.trim()) {
      return headerKey.trim();
    }

    const authorization = request.headers.authorization;
    if (
      typeof authorization === 'string' &&
      authorization.startsWith('Bearer ')
    ) {
      const token = authorization.slice('Bearer '.length).trim();
      return token || undefined;
    }

    return undefined;
  }
}
