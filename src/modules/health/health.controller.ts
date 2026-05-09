import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Res,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SkipTenantValidation } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CheckHealthUseCase } from './use-cases/check-health/check-health.use-case';

@SwaggerDecorator('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly checkHealthUseCase: CheckHealthUseCase) {}

  @Public()
  @SkipTenantValidation()
  @Get()
  @Version('1')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Health check' })
  async check(
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ status: 'ok' | 'error'; checks: Record<string, unknown> }> {
    const { isHealthy, checks } = await this.checkHealthUseCase.execute();

    res.status(
      isHealthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE,
    );

    return {
      status: isHealthy ? 'ok' : 'error',
      checks,
    };
  }
}
