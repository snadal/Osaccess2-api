import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { GetTenantUseCase } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.use-case';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class RequestMiddleware implements NestMiddleware {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getTenantUseCase: GetTenantUseCase,
  ) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Assign unique request ID for all requests FIRST
      (req as any).requestId = uuidv4();

      // Process tenant for all other routes
      try {
        const response = await this.getTenantUseCase.execute({
          includeSensitiveData: true,
        });
        (req as any).tenant = response.data;
      } catch (error: any) {
        this.logger.error('TenantMiddleware', error.message, error.stack);
        (req as any).tenant = null;
      }
      next();
    } catch (error) {
      next(error);
    }
  }
}
