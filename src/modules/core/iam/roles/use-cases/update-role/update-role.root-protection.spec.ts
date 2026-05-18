import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ROLE_NAMES } from 'src/modules/core/iam/roles/entities/roles.entity';

import { UpdateRoleUseCase } from './update-role.use-case';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    update: jest.fn(),
    checkConflictByFieldName: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
}));

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

describe('UpdateRoleUseCase — protected role', () => {
  it('throws ForbiddenException when updating root role', async () => {
    const getRoleUseCase = {
      execute: jest.fn().mockResolvedValue({
        data: { id: 1, name: ROLE_NAMES.ROOT, rights: ['*'] },
      }),
    };

    const useCase = new UpdateRoleUseCase(
      mockLogger,
      { getRepository: jest.fn() } as any,
      getRoleUseCase as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
    );

    await expect(
      useCase.execute({ id: 1, name: 'RenamedRoot' }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      useCase.execute({ id: 1, name: 'RenamedRoot' }),
    ).rejects.toThrow(/root role cannot be updated/i);
  });

  it('throws ForbiddenException when updating admin role', async () => {
    const getRoleUseCase = {
      execute: jest.fn().mockResolvedValue({
        data: { id: 2, name: ROLE_NAMES.ADMIN, rights: ['*'] },
      }),
    };

    const useCase = new UpdateRoleUseCase(
      mockLogger,
      { getRepository: jest.fn() } as any,
      getRoleUseCase as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
    );

    await expect(
      useCase.execute({ id: 2, name: 'RenamedAdmin' }),
    ).rejects.toThrow(/admin role cannot be updated/i);
  });

  it('allows updating operator role', async () => {
    const operatorRole = {
      id: 3,
      name: 'Operator',
      rights: ['staff.users.list'],
    };

    const getRoleUseCase = {
      execute: jest
        .fn()
        .mockResolvedValueOnce({ data: operatorRole })
        .mockResolvedValueOnce({ data: { ...operatorRole, name: 'Op2' } }),
    };

    const useCase = new UpdateRoleUseCase(
      mockLogger,
      {
        getRepository: jest.fn().mockResolvedValue({}),
      } as any,
      getRoleUseCase as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
    );

    const result = await useCase.execute({ id: 3, name: 'Op2' });
    expect(result.data.name).toBe('Op2');
  });
});

describe('DeleteRoleUseCase — protected role', () => {
  it('throws ForbiddenException when deleting root role', async () => {
    const { DeleteRoleUseCase } = await import(
      '../delete-role/delete-role.use-case'
    );

    const roleRepository = {
      findOne: jest.fn().mockResolvedValue({
        id: 1,
        name: ROLE_NAMES.ROOT,
        isActive: true,
      }),
      save: jest.fn(),
    };

    const useCase = new DeleteRoleUseCase(mockLogger, {
      getRepository: jest.fn().mockResolvedValue(roleRepository),
    } as any);

    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
    expect(roleRepository.save).not.toHaveBeenCalled();
  });

  it('throws ForbiddenException when deleting admin role', async () => {
    const { DeleteRoleUseCase } = await import(
      '../delete-role/delete-role.use-case'
    );

    const roleRepository = {
      findOne: jest.fn().mockResolvedValue({
        id: 2,
        name: ROLE_NAMES.ADMIN,
        isActive: true,
      }),
      save: jest.fn(),
    };

    const useCase = new DeleteRoleUseCase(mockLogger, {
      getRepository: jest.fn().mockResolvedValue(roleRepository),
    } as any);

    await expect(useCase.execute({ id: 2 })).rejects.toThrow(
      /admin role cannot be deleted/i,
    );
    expect(roleRepository.save).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when role does not exist', async () => {
    const { DeleteRoleUseCase } = await import(
      '../delete-role/delete-role.use-case'
    );

    const roleRepository = {
      findOne: jest.fn().mockResolvedValue(null),
    };

    const useCase = new DeleteRoleUseCase(mockLogger, {
      getRepository: jest.fn().mockResolvedValue(roleRepository),
    } as any);

    await expect(useCase.execute({ id: 999 })).rejects.toThrow(
      NotFoundException,
    );
  });
});
