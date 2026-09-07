import { EDGE_INCIDENCE_REPORT_EMAIL } from 'src/config';
import { RepositoryUtils } from 'src/shared/common/utils';

import { CreateIncidenceReportUseCase } from './create-incidence-report.use-case';

function makeLogger() {
  return {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  };
}

describe('CreateIncidenceReportUseCase', () => {
  const saved = {
    id: 1,
    traceId: 'trace-1',
    message: 'Login failed',
    createdAt: new Date('2026-09-07T10:00:00.000Z'),
  };

  beforeEach(() => {
    jest
      .spyOn(RepositoryUtils, 'checkConflictByFieldName')
      .mockResolvedValue(undefined as never);
    jest.spyOn(RepositoryUtils, 'save').mockResolvedValue(saved as never);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function makeUseCase(emailExecute: jest.Mock) {
    const repository = { create: jest.fn(entity => entity) };
    return new CreateIncidenceReportUseCase(
      makeLogger() as never,
      { getRepository: jest.fn().mockResolvedValue(repository) } as never,
      {
        tenant: { subdomain: 'demo-hotel' },
        tenantId: 'demo-hotel',
      } as never,
      { execute: emailExecute } as never,
    );
  }

  it('persists the report and emails it', async () => {
    const emailExecute = jest.fn().mockResolvedValue({ status: 'ok' });
    const useCase = makeUseCase(emailExecute);

    const result = await useCase.execute({
      traceId: 'trace-1',
      message: 'Login failed',
    });

    expect(result.data).toEqual(saved);
    expect(emailExecute).toHaveBeenCalledWith({
      to: EDGE_INCIDENCE_REPORT_EMAIL,
      subject: '[Edge] Incidence report — demo-hotel — trace-1',
      content: expect.stringContaining('Login failed'),
    });
  });

  it('still returns the saved report if SES fails', async () => {
    const emailExecute = jest
      .fn()
      .mockRejectedValue(new Error('SES unavailable'));
    const useCase = makeUseCase(emailExecute);

    const result = await useCase.execute({
      traceId: 'trace-1',
      message: 'Login failed',
    });

    expect(result.data).toEqual(saved);
    expect(emailExecute).toHaveBeenCalled();
  });
});
