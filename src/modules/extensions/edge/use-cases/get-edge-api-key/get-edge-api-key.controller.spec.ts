import { GetEdgeApiKeyController } from './get-edge-api-key.controller';

describe('GetEdgeApiKeyController', () => {
  it('delegates to GetEdgeApiKeyUseCase', async () => {
    const execute = jest.fn().mockResolvedValue({
      data: {
        apiKey:
          'osa_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      },
    });
    const controller = new GetEdgeApiKeyController({
      execute,
    } as never);

    const result = await controller.getEdgeApiKey();

    expect(execute).toHaveBeenCalledTimes(1);
    expect(result.data.apiKey).toMatch(/^osa_/);
  });
});
