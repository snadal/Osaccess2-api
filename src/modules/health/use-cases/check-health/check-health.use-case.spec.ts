jest.mock('src/config', () => ({
  HEALTH_MEMORY_LIMIT_BYTES: 512 * 1024 * 1024,
  API_VERSION: '1.5.1',
}));

import { DiskHealthIndicator, HealthCheckService } from '@nestjs/terminus';
import { Test, type TestingModule } from '@nestjs/testing';

import {
  CheckHealthUseCase,
  HEALTH_SERVICE_NAME,
} from './check-health.use-case';

describe('CheckHealthUseCase', () => {
  let useCase: CheckHealthUseCase;
  let healthCheck: { check: jest.Mock };
  let disk: { checkStorage: jest.Mock };

  beforeEach(async () => {
    healthCheck = {
      check: jest.fn().mockResolvedValue({
        status: 'ok',
        details: {
          memory_heap: { status: 'up', usedMB: 10, limitMB: 512 },
          memory_rss: { status: 'up', usedMB: 20, limitMB: 512 },
          disk: { status: 'up' },
          process: { status: 'up', uptimeSeconds: 5, nodeVersion: 'v22.0.0' },
        },
      }),
    };
    disk = {
      checkStorage: jest.fn().mockResolvedValue({
        storage: { status: 'up' },
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckHealthUseCase,
        { provide: HealthCheckService, useValue: healthCheck },
        { provide: DiskHealthIndicator, useValue: disk },
      ],
    }).compile();

    useCase = module.get(CheckHealthUseCase);
  });

  it('returns healthy result with service name, timestamp and checks', async () => {
    const result = await useCase.execute();

    expect(result.isHealthy).toBe(true);
    expect(result.service).toBe(HEALTH_SERVICE_NAME);
    expect(result.version).toBe('1.5.1');
    expect(new Date(result.timestamp).toString()).not.toBe('Invalid Date');
    expect(result.checks).toMatchObject({
      memory_heap: expect.objectContaining({ status: 'up' }),
      process: expect.objectContaining({ status: 'up' }),
    });
    expect(healthCheck.check).toHaveBeenCalledTimes(1);
  });

  it('returns unhealthy when terminus check throws', async () => {
    healthCheck.check.mockRejectedValue({
      causes: {
        memory_heap: { status: 'down', usedMB: 600, limitMB: 512 },
      },
    });

    const result = await useCase.execute();

    expect(result.isHealthy).toBe(false);
    expect(result.checks).toHaveProperty('memory_heap');
    expect(result.service).toBe(HEALTH_SERVICE_NAME);
  });
});
