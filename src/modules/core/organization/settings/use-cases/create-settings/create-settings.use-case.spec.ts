import { ConflictException } from '@nestjs/common';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn(),
  },
}));

import { RepositoryUtils } from 'src/shared/common/utils';

import { CreateSettingsUseCase } from './create-settings.use-case';

describe('CreateSettingsUseCase — singleton', () => {
  const mockLogger = {
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    log: jest.fn(),
  } as any;

  beforeEach(() => jest.clearAllMocks());

  it('creates settings when no active row exists', async () => {
    const saved = { id: 1, isActive: true };
    const getOne = jest.fn().mockResolvedValue(null);
    const create = jest.fn().mockReturnValue(saved);
    const settingsRepository = {
      createQueryBuilder: jest.fn().mockReturnValue({
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getOne,
      }),
      create,
    };
    const repositoryService = {
      getRepository: jest.fn().mockResolvedValue(settingsRepository),
    };
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(saved);

    const useCase = new CreateSettingsUseCase(
      repositoryService as any,
      mockLogger,
    );

    const result = await useCase.execute({ hasHotelExtension: true });

    expect(result.data).toEqual(saved);
    expect(create).toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalled();
  });

  it('throws ConflictException when active settings already exist', async () => {
    const getOne = jest.fn().mockResolvedValue({ id: 99 });
    const settingsRepository = {
      createQueryBuilder: jest.fn().mockReturnValue({
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getOne,
      }),
      create: jest.fn(),
    };
    const repositoryService = {
      getRepository: jest.fn().mockResolvedValue(settingsRepository),
    };

    const useCase = new CreateSettingsUseCase(
      repositoryService as any,
      mockLogger,
    );

    await expect(useCase.execute({})).rejects.toThrow(ConflictException);
    expect(settingsRepository.create).not.toHaveBeenCalled();
  });
});
