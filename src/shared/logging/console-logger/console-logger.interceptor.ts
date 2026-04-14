import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ConsoleLoggerService } from './console-logger.service';

@Injectable()
export class ConsoleLoggerInterceptor implements NestInterceptor {
  constructor(private readonly logger: ConsoleLoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { accessCredential, url } = request;
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const { statusCode } = response;
        const responseTime = Date.now() - now;

        this.logger.log(
          'INFO',
          'ConsoleLoggerInterceptor',
          `${accessCredential} ${url} ${statusCode} - ${responseTime}ms`,
        );
      }),
    );
  }
}
