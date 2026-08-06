import { type INestApplication, VersioningType } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { HealthController } from './health.controller';
import { CheckHealthUseCase } from './use-cases/check-health/check-health.use-case';

describe('HealthController', () => {
  let app: INestApplication;
  const execute = jest.fn();

  beforeEach(async () => {
    execute.mockResolvedValue({
      isHealthy: true,
      service: 'osaccess-2-api',
      version: '1.5.1',
      timestamp: '2026-05-17T12:00:00.000Z',
      checks: {
        memory_heap: { status: 'up' },
        process: { status: 'up', uptimeSeconds: 10 },
      },
    });

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: CheckHealthUseCase, useValue: { execute } }],
    }).compile();

    app = module.createNestApplication();
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health returns 200 and unified response shape', async () => {
    const response = await request(app.getHttpServer()).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      service: 'osaccess-2-api',
      version: '1.5.1',
      timestamp: '2026-05-17T12:00:00.000Z',
      checks: expect.any(Object),
    });
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('GET /health returns 503 when checks fail', async () => {
    execute.mockResolvedValueOnce({
      isHealthy: false,
      service: 'osaccess-2-api',
      version: '1.5.1',
      timestamp: '2026-05-17T12:00:00.000Z',
      checks: { memory_heap: { status: 'down' } },
    });

    const response = await request(app.getHttpServer()).get('/health');

    expect(response.status).toBe(503);
    expect(response.body.status).toBe('error');
  });
});
