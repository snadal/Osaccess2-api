import { NotFoundException } from '@nestjs/common';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    update: jest.fn().mockResolvedValue(undefined),
  },
}));

import { LaunchTenantSeedUseCase } from './launch-tenant-seed.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

const seedDto = {
  rootUserName: 'Root',
  rootUserEmail: 'root@example.com',
  adminUserName: 'Admin',
  adminUserEmail: 'admin@example.com',
};

function makeUseCase() {
  const rootUser = {
    id: 1,
    email: seedDto.rootUserEmail,
    name: seedDto.rootUserName,
  };
  const adminUser = {
    id: 2,
    email: seedDto.adminUserEmail,
    name: seedDto.adminUserName,
  };

  const updateUserUseCase = {
    execute: jest.fn().mockResolvedValue({ data: {} }),
  };

  const createUserUseCase = {
    execute: jest
      .fn()
      .mockResolvedValueOnce({ data: rootUser })
      .mockResolvedValueOnce({ data: adminUser }),
  };

  const createAccessProfileUseCase = {
    execute: jest
      .fn()
      .mockResolvedValue({ data: { id: 99, name: 'Master Access' } }),
  };

  const createCardReaderUseCase = {
    execute: jest
      .fn()
      .mockResolvedValue({ data: { id: 1, name: 'Card Reader ACR122' } }),
  };

  const useCase = new LaunchTenantSeedUseCase(
    mockLogger,
    {
      getRepository: jest.fn().mockResolvedValue({}),
      getDataSource: jest.fn().mockResolvedValue({ query: jest.fn() }),
    } as any,
    {
      removeNonRootUsers: jest.fn().mockResolvedValue(undefined),
    } as any,
    {
      execute: jest.fn().mockResolvedValue({ rootRoleId: 1, adminRoleId: 2 }),
    } as any,
    createUserUseCase as any,
    updateUserUseCase as any,
    { execute: jest.fn() } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    } as any,
    {
      execute: jest.fn().mockRejectedValue(new NotFoundException()),
    } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    } as any,
    {
      execute: jest
        .fn()
        .mockResolvedValue({ inserted: 0, skipped: 0, invalid: 0 }),
    } as any,
    createCardReaderUseCase as any,
    { execute: jest.fn() } as any,
    createAccessProfileUseCase as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
  );

  return {
    useCase,
    updateUserUseCase,
    createAccessProfileUseCase,
    createCardReaderUseCase,
    rootUser,
    adminUser,
  };
}

describe('LaunchTenantSeedUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('generateRandomPassword', () => {
    it('returns an 8-character uppercase alphanumeric string', () => {
      const { useCase } = makeUseCase();
      const password = useCase.generateRandomPassword();

      expect(password).toHaveLength(8);
      expect(password).toMatch(/^[0-9A-Z]+$/);
    });
  });

  describe('execute — role and Master Access assignment', () => {
    it('assigns Root role via UpdateUserUseCase before the user becomes immutable', async () => {
      const { useCase, updateUserUseCase, rootUser } = makeUseCase();

      await useCase.execute(seedDto as any);

      expect(updateUserUseCase.execute).toHaveBeenCalledWith({
        id: rootUser.id,
        roleId: 1,
      });
    });

    it('creates Master Access empty (no buildings) and assigns it to admin only', async () => {
      const {
        useCase,
        updateUserUseCase,
        createAccessProfileUseCase,
        rootUser,
        adminUser,
      } = makeUseCase();

      await useCase.execute(seedDto as any);

      expect(createAccessProfileUseCase.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Master Access',
          buildingIds: [],
        }),
      );

      const updateCalls = updateUserUseCase.execute.mock.calls.map(
        ([payload]) => payload,
      );

      expect(updateCalls).toContainEqual({
        id: adminUser.id,
        accessProfileId: 99,
      });

      const rootAccessProfileUpdates = updateCalls.filter(
        call => call.id === rootUser.id && 'accessProfileId' in call,
      );
      expect(rootAccessProfileUpdates).toHaveLength(0);
    });

    it('creates card reader and returns empty infrastructure in the response', async () => {
      const { useCase, createCardReaderUseCase } = makeUseCase();

      const result = await useCase.execute(seedDto as any);

      expect(createCardReaderUseCase.execute).toHaveBeenCalled();
      expect(result.message).toBe('Tenant seed created');
      expect(result.data.rootUserPassword).toHaveLength(8);
      expect(result.data.adminUserPassword).toHaveLength(8);
      expect(result.data.masterAccessProfile).toEqual(
        expect.objectContaining({ id: 99, name: 'Master Access' }),
      );
      expect(result.data.infrastructure).toEqual({
        spaces: [],
        subSpaces: [],
        lockSlots: [],
      });
      expect(result.data.cardReader).toEqual(
        expect.objectContaining({ name: 'Card Reader ACR122' }),
      );
    });
  });
});
