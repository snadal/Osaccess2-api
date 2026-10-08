import { EdgeOfflineReconciliationController } from './edge-offline-reconciliation.controller';

describe('EdgeOfflineReconciliationController', () => {
  it('returns processed counts from the use case', async () => {
    const execute = jest.fn().mockResolvedValue({
      ok: true,
      processed: { passcodeEvents: 1, cardEvents: 0 },
    });
    const controller = new EdgeOfflineReconciliationController({
      execute,
    } as never);
    const body = { passcodeEvents: [], cardEvents: [] };

    const result = await controller.offlineReconciliation(body);

    expect(execute).toHaveBeenCalledWith(body);
    expect(result.processed.passcodeEvents).toBe(1);
  });
});
