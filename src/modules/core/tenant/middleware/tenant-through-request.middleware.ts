import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { GetTenantUseCase } from '../queries/get-tenant/get-tenant.use-case';
import { Tenant } from '../entities/tenant.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TenantThroughRequestMiddleware implements NestMiddleware {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getTenantUseCase: GetTenantUseCase,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      let tenant: Tenant | null = null;

      try {
        const response = await this.getTenantUseCase.execute({
          isForRequest: true,
        });
        tenant = response.data;
      } catch (error: any) {
        // this.logger.error('TenantMiddleware', error.message, error.stack);
        // throw new BadRequestException(error.message);
      }

      (req as any).tenant = tenant;

      // Asignar un UUID único a la request.
      (req as any).requestId = uuidv4();

      next();
    } catch (error) {
      next(error);
    }
  }
}
