import { NotFoundException } from '@nestjs/common';
import { RepositoryUtils } from 'src/shared/common/utils';

import { UpdateSettingsUseCase } from './update-settings.use-case';

function makeSettings(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    useQueues: false,
    hasHotelExtension: true,
    ...overrides,
  };
}

function makeUseCase(
  options: {
    roleName?: string;
    existingSettings?: any;
    updatedSettings?: any;
  } = {},
) {
  const existingSettings = options.existingSettings ?? makeSettings();
  const updatedSettings = options.updatedSettings ?? existingSettings;

  const getSettingsUseCase = {
    execute: jest
      .fn()
      .mockResolvedValueOnce({ data: existingSettings })
      .mockResolvedValue({ data: updatedSettings }),
  };

  const repositoryService = {
    getRepository: jest.fn().mockResolvedValue({
      update: jest.fn(),
    }),
  };

  const repositoryUtilsUpdate = jest
    .spyOn(RepositoryUtils, 'update')
    .mockResolvedValue(undefined);

  const useCase = new UpdateSettingsUseCase(
    repositoryService as any,
    { warn: jest.fn() } as any,
    getSettingsUseCase as any,
    {
      currentUser: { role: { name: options.roleName ?? 'Admin' } },
    } as any,
  );

  return { useCase, repositoryUtilsUpdate, getSettingsUseCase };
}

describe('UpdateSettingsUseCase — marketplace extension flags', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('strips marketplace extension flags for non-root users', async () => {
    const { useCase, repositoryUtilsUpdate } = makeUseCase({
      roleName: 'Admin',
      updatedSettings: makeSettings({ useQueues: true }),
    });

    await useCase.execute({
      id: 1,
      useQueues: true,
      hasHotelExtension: false,
    });

    expect(repositoryUtilsUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        partialEntity: { useQueues: true },
      }),
    );
  });

  it('keeps marketplace extension flags for root users', async () => {
    const { useCase, repositoryUtilsUpdate } = makeUseCase({
      roleName: 'Root',
      updatedSettings: makeSettings({
        useQueues: true,
        hasHotelExtension: false,
      }),
    });

    await useCase.execute({
      id: 1,
      useQueues: true,
      hasHotelExtension: false,
    });

    expect(repositoryUtilsUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        partialEntity: {
          useQueues: true,
          hasHotelExtension: false,
        },
      }),
    );
  });

  it('returns existing settings when non-root sends only marketplace flags', async () => {
    const existingSettings = makeSettings();
    const { useCase, repositoryUtilsUpdate } = makeUseCase({
      roleName: 'Admin',
      existingSettings,
    });

    const result = await useCase.execute({
      id: 1,
      hasHotelExtension: false,
    });

    expect(repositoryUtilsUpdate).not.toHaveBeenCalled();
    expect(result.data).toEqual(existingSettings);
  });

  it('throws NotFoundException when settings do not exist', async () => {
    const getSettingsUseCase = {
      execute: jest.fn().mockRejectedValue(new NotFoundException('missing')),
    };

    const useCase = new UpdateSettingsUseCase(
      { getRepository: jest.fn() } as any,
      { warn: jest.fn() } as any,
      getSettingsUseCase as any,
      { currentUser: { role: { name: 'Root' } } } as any,
    );

    await expect(
      useCase.execute({ id: 99, useQueues: true }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
