import { Injectable } from '@nestjs/common';
import {
  DiskHealthIndicator,
  HealthCheckService,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { API_VERSION, HEALTH_MEMORY_LIMIT_BYTES } from 'src/config';

export const HEALTH_SERVICE_NAME = 'osaccess-2-api';

const DISK_THRESHOLD = 0.9;

export interface CheckHealthResult {
  /** When false, callers should respond with a 5xx-level status */
  isHealthy: boolean;
  service: string;
  version: string;
  timestamp: string;
  checks: Record<string, unknown>;
}

@Injectable()
export class CheckHealthUseCase {
  constructor(
    private readonly health: HealthCheckService,
    private readonly disk: DiskHealthIndicator,
  ) {}

  async execute(): Promise<CheckHealthResult> {
    const diskPath = process.platform === 'win32' ? 'C:\\' : '/';

    let result: Record<string, unknown>;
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
          ? (error.causes as Record<string, unknown>)
          : {};
    }

    const details: Record<string, unknown> =
      (result as { details?: Record<string, unknown> })?.details ??
      result ??
      {};

    return {
      isHealthy,
      service: HEALTH_SERVICE_NAME,
      version: API_VERSION,
      timestamp: new Date().toISOString(),
      checks: details,
    };
  }
}
