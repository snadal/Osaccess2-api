import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { TENANT_HEADER } from 'src/config';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request: Request = context.switchToHttp().getRequest();
    const tenantId = request.headers[TENANT_HEADER] as string;

    if (!tenantId) {
      throw new BadRequestException(
        `Tenant header '${TENANT_HEADER}' is missing.`,
      );
    }

    // Attach tenantId to the request object.
    (request as any).tenantId = tenantId;

    return next.handle();
  }
}
