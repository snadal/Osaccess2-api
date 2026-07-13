import { NotFoundException } from '@nestjs/common';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';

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

const defaultSubSpace = {
  id: 10,
  type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
  name: 'Default',
};

function makeSpace(id: number) {
  return {
    id,
    subSpaces: [defaultSubSpace],
  };
}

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

  const useCase = new LaunchTenantSeedUseCase(
    mockLogger,
    {
      getRepository: jest.fn().mockResolvedValue({}),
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
      execute: jest.fn().mockResolvedValue({ data: [{ id: 1 }] }),
    } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    } as any,
    {
      execute: jest
        .fn()
        .mockResolvedValueOnce({ data: makeSpace(1) })
        .mockResolvedValueOnce({ data: makeSpace(2) }),
    } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    } as any,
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
    {
      execute: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    } as any,
    { execute: jest.fn() } as any,
    {
      execute: jest
        .fn()
        .mockResolvedValue({ data: { id: 99, name: 'Master Access' } }),
    } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
  );

  return {
    useCase,
    updateUserUseCase,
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

    it('assigns Master Access profile to admin only, never to root', async () => {
      const { useCase, updateUserUseCase, rootUser, adminUser } = makeUseCase();

      await useCase.execute(seedDto as any);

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

    it('returns seed credentials and master access profile in the response', async () => {
      const { useCase } = makeUseCase();

      const result = await useCase.execute(seedDto as any);

      expect(result.message).toBe('Tenant seed created');
      expect(result.data.rootUserPassword).toHaveLength(8);
      expect(result.data.adminUserPassword).toHaveLength(8);
      expect(result.data.masterAccessProfile).toEqual(
        expect.objectContaining({ id: 99, name: 'Master Access' }),
      );
    });
  });
});
