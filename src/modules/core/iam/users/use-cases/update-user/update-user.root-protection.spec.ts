import { ForbiddenException } from '@nestjs/common';
import { ROLE_NAMES } from 'src/modules/core/iam/roles/entities/roles.entity';

import { UpdateUserUseCase } from './update-user.use-case';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    update: jest.fn().mockResolvedValue(undefined),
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

function makeUseCase(existingUser: unknown) {
  const getUserUseCase = {
    execute: jest.fn().mockResolvedValue({ data: existingUser }),
  };

  const userRepository = {
    createQueryBuilder: jest.fn(() => ({
      relation: jest.fn(() => ({
        of: jest.fn(() => ({
          set: jest.fn().mockResolvedValue(undefined),
        })),
      })),
    })),
  };

  return new UpdateUserUseCase(
    { getRepository: jest.fn().mockResolvedValue(userRepository) } as any,
    mockLogger,
    getUserUseCase as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
  );
}

describe('UpdateUserUseCase — root protection', () => {
  it('throws ForbiddenException when updating root user', async () => {
    const useCase = makeUseCase({
      id: 1,
      name: 'Root User',
      role: { name: ROLE_NAMES.ROOT },
    });

    await expect(useCase.execute({ id: 1, name: 'Hacked' })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(useCase.execute({ id: 1, name: 'Hacked' })).rejects.toThrow(
      /root user cannot be updated/i,
    );
  });

  it('allows updating admin user', async () => {
    const adminUser = {
      id: 2,
      name: 'Admin User',
      role: { name: ROLE_NAMES.ADMIN },
    };

    const getUserUseCase = {
      execute: jest
        .fn()
        .mockResolvedValueOnce({ data: adminUser })
        .mockResolvedValueOnce({ data: { ...adminUser, name: 'Admin2' } }),
    };

    const userRepository = {
      createQueryBuilder: jest.fn(() => ({
        relation: jest.fn(() => ({
          of: jest.fn(() => ({
            set: jest.fn().mockResolvedValue(undefined),
          })),
        })),
      })),
    };

    const useCase = new UpdateUserUseCase(
      { getRepository: jest.fn().mockResolvedValue(userRepository) } as any,
      mockLogger,
      getUserUseCase as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
    );

    const result = await useCase.execute({ id: 2, name: 'Admin2' });
    expect(result.data.name).toBe('Admin2');
  });
});

describe('DeleteUserUseCase — protected user (integration)', () => {
  it('throws ForbiddenException when deleting root user', async () => {
    const { DeleteUserUseCase } = await import(
      '../delete-user/delete-user.use-case'
    );

    const getUserUseCase = {
      execute: jest.fn().mockResolvedValue({
        data: {
          id: 1,
          role: { name: ROLE_NAMES.ROOT },
          ownedAccessPolicies: [],
        },
      }),
    };

    const useCase = new DeleteUserUseCase(
      {
        getRepository: jest.fn().mockResolvedValue({ save: jest.fn() }),
      } as any,
      mockLogger,
      getUserUseCase as any,
      { execute: jest.fn() } as any,
    );

    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws ForbiddenException when deleting admin user', async () => {
    const { DeleteUserUseCase } = await import(
      '../delete-user/delete-user.use-case'
    );

    const getUserUseCase = {
      execute: jest.fn().mockResolvedValue({
        data: {
          id: 2,
          role: { name: ROLE_NAMES.ADMIN },
          ownedAccessPolicies: [],
        },
      }),
    };

    const useCase = new DeleteUserUseCase(
      {
        getRepository: jest.fn().mockResolvedValue({ save: jest.fn() }),
      } as any,
      mockLogger,
      getUserUseCase as any,
      { execute: jest.fn() } as any,
    );

    await expect(useCase.execute({ id: 2 })).rejects.toThrow(
      /admin user cannot be deleted/i,
    );
  });
});
