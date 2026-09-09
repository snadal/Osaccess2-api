import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

import { MetricsService } from './metrics.service';

@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (!this.metricsService.isEnabled()) {
      return next.handle();
    }

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    if (this.shouldSkipRequest(request)) {
      return next.handle();
    }

    const start = process.hrtime.bigint();

    return next.handle().pipe(
      tap(() => {
        this.recordRequest(request, response.statusCode, start);
      }),
      catchError(error => {
        const statusCode =
          typeof error?.getStatus === 'function' ? error.getStatus() : 500;
        this.recordRequest(request, statusCode, start);
        return throwError(() => error);
      }),
    );
  }

  private shouldSkipRequest(request: Request): boolean {
    return (
      request.path.includes('/metrics') ||
      request.path.includes('/health') ||
      request.path.includes('/.well-known') ||
      request.path.startsWith('/upkey/')
    );
  }

  private recordRequest(
    request: Request,
    statusCode: number,
    start: bigint,
  ): void {
    const durationSeconds =
      Number(process.hrtime.bigint() - start) / 1_000_000_000;

    this.metricsService.recordHttpRequest(
      request.method,
      this.resolveRoute(request),
      statusCode,
      durationSeconds,
    );
  }

  private resolveRoute(request: Request): string {
    if (request.route?.path) {
      const base = request.baseUrl ?? '';
      return `${base}${request.route.path}`;
    }

    return 'unmatched';
  }
}
