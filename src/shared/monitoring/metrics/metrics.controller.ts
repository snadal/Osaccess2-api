import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Res,
  UseGuards,
  Version,
} from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiSecurity } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Response } from 'express';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SkipTenantValidation } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { MetricsService } from './metrics.service';
import { MetricsAuthGuard } from './metrics-auth.guard';

@SwaggerDecorator('Metrics')
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @SkipThrottle()
  @Public()
  @SkipTenantValidation()
  @UseGuards(MetricsAuthGuard)
  @Get()
  @Version('1')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Prometheus metrics scrape endpoint' })
  @ApiProduces('text/plain')
  @ApiSecurity('metrics-api-key')
  async getMetrics(@Res() res: Response): Promise<void> {
    if (!this.metricsService.isEnabled()) {
      throw new NotFoundException('Metrics are disabled');
    }

    const metrics = await this.metricsService.getMetrics();
    res.setHeader('Content-Type', this.metricsService.getContentType());
    res.status(HttpStatus.OK).send(metrics);
  }
}
