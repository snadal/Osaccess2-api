import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { CreateUserUseCase } from './create-user.use-case';

/**
 * Unit tests for CreateUserUseCase.
 *
 * Business rules under test:
 *  1. name is required
 *  2. hasOSAccessAccount=true requires both email and password
 *  3. password without email is rejected
 *  4. Active user with same email → ConflictException
 *  5. Inactive user with same email → restore instead of create
 *  6. Password is bcrypt-hashed before save
 *  7. Password is removed from the response
 *  8. accessProfileId, roleId, accessSchedulerId are validated via their use-cases
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: { save: jest.fn() },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password'),
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

function makeRepo(existingUser: any = null) {
  return {
    findOne: jest.fn().mockResolvedValue(existingUser),
    create: jest.fn().mockImplementation((dto: any) => ({ ...dto })),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo: any) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeProfileUseCase(profile: any = { id: 5 }) {
  return { execute: jest.fn().mockResolvedValue({ data: profile }) };
}

function makeRoleUseCase(role: any = { id: 3 }) {
  return { execute: jest.fn().mockResolvedValue({ data: role }) };
}

function makeAccessSchedulerUseCase(accessScheduler: any = { id: 7 }) {
  return { execute: jest.fn().mockResolvedValue({ data: accessScheduler }) };
}

function makeUseCase(existingUser: any = null) {
  const repo = makeRepo(existingUser);
  const useCase = new CreateUserUseCase(
    makeRepositoryService(repo) as any,
    mockLogger,
    makeProfileUseCase() as any,
    makeRoleUseCase() as any,
    makeAccessSchedulerUseCase() as any,
  );
  return { useCase, repo };
}

const BASE_DTO = { name: 'John Doe' } as any;

// ── input validation ──────────────────────────────────────────────────────────

describe('CreateUserUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('delegates name validation to ValidationUtils', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new BadRequestException('name required');
    });
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      name: undefined,
    });
  });

  it('throws when hasOSAccessAccount=true and no email', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({});
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({
        ...BASE_DTO,
        hasOSAccessAccount: true,
        password: 'pass',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws when hasOSAccessAccount=true and no password', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({});
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({
        ...BASE_DTO,
        hasOSAccessAccount: true,
        email: 'a@b.com',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws when password is provided without email', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({});
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({ ...BASE_DTO, password: 'secret' }),
    ).rejects.toThrow(BadRequestException);
  });
});

// ── conflict / restore ────────────────────────────────────────────────────────

describe('CreateUserUseCase — conflict and restore', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ConflictException when active user with same email exists', async () => {
    const existing = { id: 99, email: 'a@b.com', isActive: true };
    const { useCase } = makeUseCase(existing);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ ...existing });

    await expect(
      useCase.execute({ ...BASE_DTO, email: 'a@b.com' }),
    ).rejects.toThrow(ConflictException);
  });

  it('restores an inactive user instead of creating a new one', async () => {
    const existing = {
      id: 99,
      email: 'a@b.com',
      isActive: false,
      password: 'old',
    };
    const { useCase } = makeUseCase(existing);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      ...existing,
      isActive: true,
    });

    await useCase.execute({ ...BASE_DTO, email: 'a@b.com' });

    // save should be called with the restored entity (isActive=true, deletedAt=null)
    const savedEntity = (RepositoryUtils.save as jest.Mock).mock.calls[0][0]
      .entity;
    expect(savedEntity.id).toBe(99);
    expect(savedEntity.isActive).toBe(true);
    expect(savedEntity.deletedAt).toBeNull();
  });

  it('updates the restored user with new DTO values', async () => {
    const existing = {
      id: 99,
      email: 'a@b.com',
      isActive: false,
      name: 'Old Name',
    };
    const { useCase } = makeUseCase(existing);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      ...existing,
      name: 'New Name',
    });

    await useCase.execute({ ...BASE_DTO, name: 'New Name', email: 'a@b.com' });

    const savedEntity = (RepositoryUtils.save as jest.Mock).mock.calls[0][0]
      .entity;
    expect(savedEntity.name).toBe('New Name');
  });
});

// ── password ──────────────────────────────────────────────────────────────────

describe('CreateUserUseCase — password handling', () => {
  beforeEach(() => jest.clearAllMocks());

  it('hashes the password with bcrypt before saving', async () => {
    const { useCase } = makeUseCase();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'John',
    });

    await useCase.execute({
      ...BASE_DTO,
      email: 'a@b.com',
      password: 'plaintext',
    });

    expect(bcrypt.hash).toHaveBeenCalledWith('plaintext', 10);
    const saved = (RepositoryUtils.save as jest.Mock).mock.calls[0][0].entity;
    expect(saved.password).toBe('hashed-password');
  });

  it('stores password as-is when passwordAlreadyHashed is true', async () => {
    const { useCase } = makeUseCase();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'John',
    });
    const osa1Hash =
      '$2a$10$qvN3RZH/vJQXgy579V0BPOVoNgZnA06OonatPprV0AKhr4rNQ.lIC';

    await useCase.execute(
      {
        ...BASE_DTO,
        email: 'a@b.com',
        password: osa1Hash,
        hasOSAccessAccount: true,
      },
      { passwordAlreadyHashed: true },
    );

    expect(bcrypt.hash).not.toHaveBeenCalled();
    const saved = (RepositoryUtils.save as jest.Mock).mock.calls[0][0].entity;
    expect(saved.password).toBe(osa1Hash);
  });

  it('rejects invalid hash when passwordAlreadyHashed is true', async () => {
    const { useCase } = makeUseCase();

    await expect(
      useCase.execute(
        {
          ...BASE_DTO,
          email: 'a@b.com',
          password: 'not-a-bcrypt-hash',
          hasOSAccessAccount: true,
        },
        { passwordAlreadyHashed: true },
      ),
    ).rejects.toThrow(BadRequestException);

    expect(bcrypt.hash).not.toHaveBeenCalled();
  });

  it('does not hash when no password is provided', async () => {
    const { useCase } = makeUseCase();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'John',
    });

    await useCase.execute(BASE_DTO);

    expect(bcrypt.hash).not.toHaveBeenCalled();
  });

  it('removes password from the response', async () => {
    const { useCase } = makeUseCase();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'John',
      password: 'hashed-password',
    });

    const result = await useCase.execute({
      ...BASE_DTO,
      email: 'a@b.com',
      password: 'secret',
    });

    expect(result.data.password).toBeUndefined();
  });
});

// ── relation validation ────────────────────────────────────────────────────────

describe('CreateUserUseCase — relation validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when accessProfileId does not exist', async () => {
    const repo = makeRepo();
    const profileUseCase = {
      execute: jest.fn().mockRejectedValue(new NotFoundException()),
    };
    const useCase = new CreateUserUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
      profileUseCase as any,
      makeRoleUseCase() as any,
      makeAccessSchedulerUseCase() as any,
    );

    await expect(
      useCase.execute({ ...BASE_DTO, accessProfileId: 99 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException when roleId does not exist', async () => {
    const repo = makeRepo();
    const roleUseCase = {
      execute: jest.fn().mockRejectedValue(new NotFoundException()),
    };
    const useCase = new CreateUserUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
      makeProfileUseCase() as any,
      roleUseCase as any,
      makeAccessSchedulerUseCase() as any,
    );

    await expect(useCase.execute({ ...BASE_DTO, roleId: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws NotFoundException when accessSchedulerId does not exist', async () => {
    const repo = makeRepo();
    const accessSchedulerUseCase = {
      execute: jest.fn().mockRejectedValue(new NotFoundException()),
    };
    const useCase = new CreateUserUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
      makeProfileUseCase() as any,
      makeRoleUseCase() as any,
      accessSchedulerUseCase as any,
    );

    await expect(
      useCase.execute({ ...BASE_DTO, accessSchedulerId: 99 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('skips relation lookups when optional IDs are not provided', async () => {
    const profileUseCase = makeProfileUseCase();
    const roleUseCase = makeRoleUseCase();
    const accessSchedulerUseCase = makeAccessSchedulerUseCase();
    const repo = makeRepo();

    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'John',
    });

    const useCase = new CreateUserUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
      profileUseCase as any,
      roleUseCase as any,
      accessSchedulerUseCase as any,
    );

    await useCase.execute(BASE_DTO);

    expect(profileUseCase.execute).not.toHaveBeenCalled();
    expect(roleUseCase.execute).not.toHaveBeenCalled();
    expect(accessSchedulerUseCase.execute).not.toHaveBeenCalled();
  });
});

// ── happy path ────────────────────────────────────────────────────────────────

describe('CreateUserUseCase — happy path', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns saved user wrapped in { data }', async () => {
    const { useCase } = makeUseCase();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 42,
      name: 'John',
    });

    const result = await useCase.execute(BASE_DTO);

    expect(result).toHaveProperty('data');
    expect(result.data.id).toBe(42);
  });

  it('assigns role, profile and access scheduler to the created model', async () => {
    const repo = makeRepo();
    const profileUseCase = makeProfileUseCase({ id: 5 });
    const roleUseCase = makeRoleUseCase({ id: 3 });
    const accessSchedulerUseCase = makeAccessSchedulerUseCase({ id: 7 });

    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'John',
    });

    const useCase = new CreateUserUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
      profileUseCase as any,
      roleUseCase as any,
      accessSchedulerUseCase as any,
    );

    await useCase.execute({
      ...BASE_DTO,
      accessProfileId: 5,
      roleId: 3,
      accessSchedulerId: 7,
    });

    const saved = (RepositoryUtils.save as jest.Mock).mock.calls[0][0].entity;
    expect(saved.accessProfile).toEqual({ id: 5 });
    expect(saved.role).toEqual({ id: 3 });
    expect(saved.accessScheduler).toEqual({ id: 7 });
  });
});
