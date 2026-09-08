import { EDGE_INCIDENCE_REPORT_EMAIL } from 'src/config';
import { RepositoryUtils } from 'src/shared/common/utils';

import {
  CreateIncidenceReportUseCase,
  EDGE_LOG_TAIL_MARKER,
  splitEdgeIncidenceReportMessage,
} from './create-incidence-report.use-case';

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

  it('renders the Edge log tail in a separate email section', async () => {
    const emailExecute = jest.fn().mockResolvedValue({ status: 'ok' });
    const useCase = makeUseCase(emailExecute);
    const message = [
      'Login failed',
      '',
      'source=osaccess-edge hostname=desk-1 tenant=demo-hotel',
      '',
      EDGE_LOG_TAIL_MARKER,
      '[2026-09-08T10:00:00.000Z] [auth] login failed',
    ].join('\n');
    jest.spyOn(RepositoryUtils, 'save').mockResolvedValue({
      ...saved,
      message,
    } as never);

    await useCase.execute({
      traceId: 'trace-1',
      message,
    });

    const content = emailExecute.mock.calls[0][0].content as string;
    expect(content).toContain('osaccess-edge.log (tail)');
    expect(content).toContain('[auth] login failed');
    expect(content).toContain('Mensaje:');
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

describe('splitEdgeIncidenceReportMessage', () => {
  it('splits body and log tail on the Edge marker', () => {
    expect(
      splitEdgeIncidenceReportMessage(
        `hello\n\n${EDGE_LOG_TAIL_MARKER}\nline-1\nline-2`,
      ),
    ).toEqual({ body: 'hello', logTail: 'line-1\nline-2' });
  });

  it('returns the whole message when there is no log tail', () => {
    expect(splitEdgeIncidenceReportMessage('just text')).toEqual({
      body: 'just text',
      logTail: null,
    });
  });

  it('truncates an oversized log tail for the email', () => {
    const huge = 'x'.repeat(70_000);
    const { logTail } = splitEdgeIncidenceReportMessage(
      `hello\n\n${EDGE_LOG_TAIL_MARKER}\n${huge}`,
    );
    expect(logTail).toBeTruthy();
    expect(logTail!.length).toBeLessThan(huge.length);
    expect(logTail!.endsWith('…[truncated]')).toBe(true);
  });
});
