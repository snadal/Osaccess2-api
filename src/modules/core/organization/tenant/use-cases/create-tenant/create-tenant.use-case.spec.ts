import { ConflictException } from '@nestjs/common';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
}));

import { RepositoryUtils } from 'src/shared/common/utils';

import { CreateTenantUseCase } from './create-tenant.use-case';

describe('CreateTenantUseCase — singleton', () => {
  const mockLogger = {
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    log: jest.fn(),
  } as any;

  const createTenantDto = {
    name: 'Hotel',
    subdomain: 'hotel',
    timeZone: 'Europe/Madrid',
    osaccessServiceUrl: 'https://api.example.com',
    osaccessWebUrl: 'https://web.example.com',
    omnilockServiceUrl: 'https://omnilock.example.com',
    omnilockId: 1,
    omnilockUsername: 'user',
    omnilockPassword: 'pass',
  };

  beforeEach(() => jest.clearAllMocks());

  it('creates tenant when no active row exists', async () => {
    const saved = { id: 1, isActive: true, ...createTenantDto };
    const getOne = jest.fn().mockResolvedValue(null);
    const create = jest.fn().mockReturnValue(saved);
    const tenantRepository = {
      createQueryBuilder: jest.fn().mockReturnValue({
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getOne,
      }),
      create,
    };
    const repositoryService = {
      getRepository: jest.fn().mockResolvedValue(tenantRepository),
    };
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(saved);

    const useCase = new CreateTenantUseCase(
      mockLogger,
      repositoryService as any,
    );

    const result = await useCase.execute(createTenantDto as any);

    expect(result.data).toEqual(saved);
    expect(create).toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalled();
  });

  it('throws ConflictException when active tenant already exists', async () => {
    const getOne = jest.fn().mockResolvedValue({ id: 99 });
    const tenantRepository = {
      createQueryBuilder: jest.fn().mockReturnValue({
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getOne,
      }),
      create: jest.fn(),
    };
    const repositoryService = {
      getRepository: jest.fn().mockResolvedValue(tenantRepository),
    };

    const useCase = new CreateTenantUseCase(
      mockLogger,
      repositoryService as any,
    );

    await expect(useCase.execute(createTenantDto as any)).rejects.toThrow(
      ConflictException,
    );
    expect(tenantRepository.create).not.toHaveBeenCalled();
  });
});
