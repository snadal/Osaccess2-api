import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { GetTenantUseCase } from '../queries/get-tenant/get-tenant.use-case';
import { Tenant } from '../entities/tenant.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable()
export class TenantThroughRequestMiddleware implements NestMiddleware {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getTenantUseCase: GetTenantUseCase,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      // Get the complete tenant object using the use case.
      let tenant: Tenant | null = null;

      try {
        tenant = await this.getTenantUseCase.execute({});
      } catch (error: any) {
        //this.logger.error('TenantMiddleware', error.message, error.stack);
        //throw new BadRequestException(error.message); // Prevent the app from crashing.
      }

      // Attach the complete tenant object to the request.
      (req as any).tenant = tenant;

      next();
    } catch (error) {
      next(error);
    }
  }
}
