import { UnauthorizedException } from '@nestjs/common';

import { GetEdgeApiKeyUseCase } from './get-edge-api-key.use-case';

function makeLogger() {
  return {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  };
}

describe('GetEdgeApiKeyUseCase', () => {
  it('returns the existing user API key', async () => {
    const getOne = jest.fn().mockResolvedValue({
      id: 7,
      apiKey:
        'osa_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    });
    const save = jest.fn();
    const useCase = new GetEdgeApiKeyUseCase(
      {
        getRepository: jest.fn().mockResolvedValue({
          createQueryBuilder: () => ({
            addSelect: () => ({
              where: () => ({
                andWhere: () => ({ getOne }),
              }),
            }),
          }),
          save,
        }),
      } as never,
      { currentUser: { id: 7 } } as never,
      makeLogger() as never,
    );

    const result = await useCase.execute();

    expect(result.data.apiKey.startsWith('osa_')).toBe(true);
    expect(save).not.toHaveBeenCalled();
  });

  it('generates and stores a key when the user has none', async () => {
    const user: { id: number; apiKey?: string } = { id: 7 };
    const getOne = jest.fn().mockResolvedValue(user);
    const save = jest.fn().mockImplementation(async entity => entity);
    const useCase = new GetEdgeApiKeyUseCase(
      {
        getRepository: jest.fn().mockResolvedValue({
          createQueryBuilder: () => ({
            addSelect: () => ({
              where: () => ({
                andWhere: () => ({ getOne }),
              }),
            }),
          }),
          save,
        }),
      } as never,
      { currentUser: { id: 7 } } as never,
      makeLogger() as never,
    );

    const result = await useCase.execute();

    expect(result.data.apiKey).toMatch(/^osa_[0-9a-f]{64}$/);
    expect(save).toHaveBeenCalled();
  });

  it('rejects unauthenticated requests', async () => {
    const useCase = new GetEdgeApiKeyUseCase(
      { getRepository: jest.fn() } as never,
      { currentUser: undefined } as never,
      makeLogger() as never,
    );

    await expect(useCase.execute()).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
