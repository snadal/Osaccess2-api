import {
  Injectable,
  NestMiddleware,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TENANT_HEADER } from 'src/config';
import { GetTenantUseCase } from '../queries/get-tenant/get-tenant.use-case';
import { GetTenantDto } from '../queries/get-tenant/get-tenant.dto';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly getTenantUseCase: GetTenantUseCase) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      // Try to get tenantId from header first
      let tenantId = req.headers[TENANT_HEADER] as string;

      // If not in header, try body
      if (!tenantId && req.body) {
        tenantId = req.body.tenantId;
      }

      // If not in body, try query params
      if (!tenantId && req.query) {
        tenantId = req.query.tenantId as string;
      }

      if (!tenantId) {
        throw new BadRequestException(
          `Tenant ID not found in header '${TENANT_HEADER}', request body, or query parameters.`,
        );
      }

      // API KEY - No puede llamarse a obtener el tenant como si fuese la config. 
      // No va para creacion de tenant porque llama al tenant. !!!!!!!!!!!!!!!
      // Considerar tabla extra para settings y el apikey.

      /* // Get the complete tenant object using the use case
      const getTenantDto = new GetTenantDto();
      const tenant = await this.getTenantUseCase.execute(getTenantDto);

      // Attach both tenantId and the complete tenant object to the request
      (req as any).tenantId = tenantId;
      (req as any).tenant = tenant; */

      next();
    } catch (error) {
      next(error);
    }
  }
}
