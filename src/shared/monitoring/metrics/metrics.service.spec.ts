jest.mock('src/config', () => ({
  ...jest.requireActual('src/config'),
  metricsEnabled: true,
  API_VERSION: '1.3.4',
}));

import { MetricsService } from './metrics.service';

describe('MetricsService', () => {
  it('records HTTP metrics and exposes Prometheus text format', async () => {
    const service = new MetricsService();
    service.onModuleInit();

    service.recordHttpRequest('GET', '/v1/health', 200, 0.012);

    const metrics = await service.getMetrics();

    expect(metrics).toContain('osaccess2_http_requests_total');
    expect(metrics).toContain('osaccess2_http_request_duration_seconds');
    expect(metrics).toContain('osaccess2_process_cpu_user_seconds_total');
    expect(metrics).toContain('method="GET"');
    expect(metrics).toContain('route="/v1/health"');
    expect(metrics).toContain('status_code="200"');
  });
});
