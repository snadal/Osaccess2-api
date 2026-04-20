import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'crypto';
import { METRICS_API_KEY, NODE_ENV } from 'src/config';

const HEADER = 'x-metrics-key';

@Injectable()
export class MetricsApiKeyGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    if (!METRICS_API_KEY) {
      if (NODE_ENV === 'production') {
        throw new ServiceUnavailableException(
          'Metrics endpoint is disabled: METRICS_API_KEY not configured.',
        );
      }
      return true;
    }

    const req = ctx.switchToHttp().getRequest();
    const provided = req.headers?.[HEADER];
    if (typeof provided !== 'string' || provided.length === 0) {
      throw new UnauthorizedException();
    }

    const a = Buffer.from(provided);
    const b = Buffer.from(METRICS_API_KEY);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
