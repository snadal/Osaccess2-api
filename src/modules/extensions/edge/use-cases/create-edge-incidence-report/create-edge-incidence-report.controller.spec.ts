import { CreateEdgeIncidenceReportController } from './create-edge-incidence-report.controller';

describe('CreateEdgeIncidenceReportController', () => {
  it('delegates to CreateIncidenceReportUseCase', async () => {
    const execute = jest.fn().mockResolvedValue({ data: { id: 1 } });
    const controller = new CreateEdgeIncidenceReportController({
      execute,
    } as never);

    const dto = { traceId: 'trace-1', message: 'Login failed' };
    const result = await controller.createEdgeIncidenceReport(dto);

    expect(execute).toHaveBeenCalledWith(dto);
    expect(result).toEqual({ data: { id: 1 } });
  });
});
