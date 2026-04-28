import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Res,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import {
  DiskHealthIndicator,
  HealthCheckService,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { Response } from 'express';
import { HEALTH_MEMORY_LIMIT_BYTES } from 'src/config';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SkipTenantValidation } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

const DISK_THRESHOLD = 0.9; // 90%

@SwaggerDecorator('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly disk: DiskHealthIndicator,
  ) {}

  @Public()
  @SkipTenantValidation()
  @Get()
  @Version('1')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Health check' })
  async check(
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ status: 'ok' | 'error'; checks: Record<string, any> }> {
    const diskPath = process.platform === 'win32' ? 'C:\\' : '/';

    let result: Record<string, any>;
    let isHealthy = true;

    try {
      result = await this.health.check([
        (): HealthIndicatorResult => {
          const used = process.memoryUsage().heapUsed;
          return {
            memory_heap: {
              status: used < HEALTH_MEMORY_LIMIT_BYTES ? 'up' : 'down',
              description: 'V8 heap memory used by the Node.js process',
              usedMB: Math.round(used / 1024 / 1024),
              limitMB: Math.round(HEALTH_MEMORY_LIMIT_BYTES / 1024 / 1024),
            },
          };
        },
        (): HealthIndicatorResult => {
          const used = process.memoryUsage().rss;
          return {
            memory_rss: {
              status: used < HEALTH_MEMORY_LIMIT_BYTES ? 'up' : 'down',
              description:
                'Total memory reserved by the OS for this process (heap + native buffers + shared libs)',
              usedMB: Math.round(used / 1024 / 1024),
              limitMB: Math.round(HEALTH_MEMORY_LIMIT_BYTES / 1024 / 1024),
            },
          };
        },
        async (): Promise<HealthIndicatorResult> => {
          const raw = await this.disk.checkStorage('disk', {
            path: diskPath,
            thresholdPercent: DISK_THRESHOLD,
          });
          return {
            disk: {
              ...raw['storage'],
              description: `Disk usage on ${diskPath} — alert threshold at ${DISK_THRESHOLD * 100}%`,
            },
          };
        },
        (): HealthIndicatorResult => ({
          process: {
            status: 'up',
            description: 'Node.js process runtime info',
            uptimeSeconds: Math.floor(process.uptime()),
            nodeVersion: process.version,
            pid: process.pid,
          },
        }),
      ]);
    } catch (error) {
      isHealthy = false;
      result =
        error !== null &&
        typeof error === 'object' &&
        'causes' in error &&
        typeof error.causes === 'object'
          ? error.causes
          : {};
    }

    res.status(isHealthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE);

    // Flatten info/error/details into a single `checks` map
    const details: Record<string, any> =
      (result as any)?.details ?? result ?? {};

    return {
      status: isHealthy ? 'ok' : 'error',
      checks: details,
    };
  }
}
