jest.mock('src/config', () => ({
  metricsApiKey: '',
}));

import { type INestApplication, VersioningType } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';
import { MetricsAuthGuard } from './metrics-auth.guard';

describe('MetricsController', () => {
  let app: INestApplication;
  const metricsService = {
    isEnabled: jest.fn().mockReturnValue(true),
    getMetrics: jest
      .fn()
      .mockResolvedValue(
        '# HELP osaccess2_http_requests_total Total number of HTTP requests\n',
      ),
    getContentType: jest
      .fn()
      .mockReturnValue('text/plain; version=0.0.4; charset=utf-8'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MetricsController],
      providers: [
        MetricsAuthGuard,
        { provide: MetricsService, useValue: metricsService },
      ],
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

  it('GET /v1/metrics returns Prometheus exposition format', async () => {
    const response = await request(app.getHttpServer()).get('/v1/metrics');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/plain');
    expect(response.text).toContain('osaccess2_http_requests_total');
    expect(metricsService.getMetrics).toHaveBeenCalledTimes(1);
  });

  it('GET /v1/metrics returns 404 when metrics are disabled', async () => {
    metricsService.isEnabled.mockReturnValueOnce(false);

    const response = await request(app.getHttpServer()).get('/v1/metrics');

    expect(response.status).toBe(404);
    expect(metricsService.getMetrics).not.toHaveBeenCalled();
  });
});
