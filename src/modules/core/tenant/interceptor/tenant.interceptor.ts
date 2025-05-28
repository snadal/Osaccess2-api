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
    
    // Try to get tenantId from header first
    let tenantId = request.headers[TENANT_HEADER] as string;

    // If not in header, try body
    if (!tenantId && request.body) {
      tenantId = request.body.tenantId;
    }

    // If not in body, try query params
    if (!tenantId && request.query) {
      tenantId = request.query.tenantId as string;
    }

    if (!tenantId) {
      throw new BadRequestException(
        `Tenant ID not found in header '${TENANT_HEADER}', request body, or query parameters.`,
      );
    }

    // Attach tenantId to the request object.
    (request as any).tenantId = tenantId;

    return next.handle();
  }
}
