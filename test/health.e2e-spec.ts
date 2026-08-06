jest.mock('src/config', () => ({
  HEALTH_MEMORY_LIMIT_BYTES: 4 * 1024 * 1024 * 1024,
  API_VERSION: '1.5.2',
}));

import { type INestApplication, VersioningType } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { HealthModule } from 'src/modules/health/health.module';
import request from 'supertest';

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [HealthModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns 200 with unified payload and terminus checks', async () => {
    const response = await request(app.getHttpServer()).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      status: 'ok',
      service: 'osaccess-2-api',
      version: '1.5.2',
      timestamp: expect.any(String),
    });

    const { checks } = response.body;
    expect(checks.memory_heap).toMatchObject({ status: 'up' });
    expect(checks.memory_rss).toMatchObject({ status: 'up' });
    expect(checks.process).toMatchObject({
      status: 'up',
      uptimeSeconds: expect.any(Number),
    });
    if (checks.disk) {
      expect(checks.disk).toMatchObject({ status: expect.any(String) });
    }
  });
});
