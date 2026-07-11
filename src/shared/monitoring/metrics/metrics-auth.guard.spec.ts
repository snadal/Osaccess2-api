import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';

const TEST_METRICS_API_KEY = 'test-metrics-api-key';

jest.mock('src/config', () => ({
  metricsApiKey: TEST_METRICS_API_KEY,
}));

import { MetricsAuthGuard } from './metrics-auth.guard';

function createContext(headers: Record<string, string>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as ExecutionContext;
}

describe('MetricsAuthGuard', () => {
  const guard = new MetricsAuthGuard();

  it('allows request with valid x-metrics-api-key header', () => {
    expect(
      guard.canActivate(
        createContext({ 'x-metrics-api-key': TEST_METRICS_API_KEY }),
      ),
    ).toBe(true);
  });

  it('allows request with valid Authorization Bearer token', () => {
    expect(
      guard.canActivate(
        createContext({ authorization: `Bearer ${TEST_METRICS_API_KEY}` }),
      ),
    ).toBe(true);
  });

  it('rejects request without credentials', () => {
    expect(() => guard.canActivate(createContext({}))).toThrow(
      UnauthorizedException,
    );
  });

  it('rejects request with invalid key', () => {
    expect(() =>
      guard.canActivate(createContext({ 'x-metrics-api-key': 'wrong-key' })),
    ).toThrow(UnauthorizedException);
  });
});
