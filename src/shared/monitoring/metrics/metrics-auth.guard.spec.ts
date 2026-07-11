import { type ExecutionContext } from '@nestjs/common';

const TEST_METRICS_API_KEY = 'test-metrics-api-key';

describe('MetricsAuthGuard', () => {
  describe('when METRICS_API_KEY is configured', () => {
    beforeEach(() => {
      jest.resetModules();
      jest.doMock('src/config', () => ({
        metricsApiKey: TEST_METRICS_API_KEY,
      }));
    });

    it('allows request with valid x-metrics-api-key header', async () => {
      const { MetricsAuthGuard } = await import('./metrics-auth.guard');
      const guard = new MetricsAuthGuard();

      expect(
        guard.canActivate(
          createContext({ 'x-metrics-api-key': TEST_METRICS_API_KEY }),
        ),
      ).toBe(true);
    });

    it('allows request with valid Authorization Bearer token', async () => {
      const { MetricsAuthGuard } = await import('./metrics-auth.guard');
      const guard = new MetricsAuthGuard();

      expect(
        guard.canActivate(
          createContext({ authorization: `Bearer ${TEST_METRICS_API_KEY}` }),
        ),
      ).toBe(true);
    });

    it('rejects request without credentials', async () => {
      const { MetricsAuthGuard } = await import('./metrics-auth.guard');
      const guard = new MetricsAuthGuard();

      expect(() => guard.canActivate(createContext({}))).toThrow(
        'Invalid metrics API key',
      );
    });

    it('rejects request with invalid key', async () => {
      const { MetricsAuthGuard } = await import('./metrics-auth.guard');
      const guard = new MetricsAuthGuard();

      expect(() =>
        guard.canActivate(createContext({ 'x-metrics-api-key': 'wrong-key' })),
      ).toThrow('Invalid metrics API key');
    });
  });

  describe('when METRICS_API_KEY is empty', () => {
    beforeEach(() => {
      jest.resetModules();
      jest.doMock('src/config', () => ({
        metricsApiKey: '',
      }));
    });

    it('allows request without credentials', async () => {
      const { MetricsAuthGuard } = await import('./metrics-auth.guard');
      const guard = new MetricsAuthGuard();

      expect(guard.canActivate(createContext({}))).toBe(true);
    });
  });
});

function createContext(headers: Record<string, string>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as ExecutionContext;
}
