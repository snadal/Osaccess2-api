import { BadRequestException } from '@nestjs/common';

import { CreateAccessSchedulerUseCase } from './create-access-scheduler.use-case';

/**
 * Unit tests for CreateAccessSchedulerUseCase.
 *
 * Business rules:
 *  1. Requires name (BadRequestException via ValidationUtils)
 *  2. Conflict check (case-insensitive)
 *  3. Creates and saves scheduler
 *  4. Assigns users via updateUserUseCase when userIds provided
 *  5. Returns the saved scheduler
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    checkConflictByFieldName: jest.fn(),
    save: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeScheduler(overrides: Partial<any> = {}): any {
  return { id: 1, name: 'Morning', isActive: true, ...overrides };
}

function makeRepository(saved = makeScheduler()) {
  (RepositoryUtils.save as jest.Mock).mockResolvedValue(saved);
  return {
    create: jest.fn().mockReturnValue({ name: saved.name }),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo), _repo: repo };
}

function makeListUsersUseCase(users: any[] = []) {
  return { execute: jest.fn().mockResolvedValue({ data: users }) };
}

function makeUpdateUserUseCase() {
  return { execute: jest.fn().mockResolvedValue({ data: {} }) };
}

function makeUseCase({
  savedScheduler = makeScheduler(),
  users = [],
}: {
  savedScheduler?: any;
  users?: any[];
} = {}) {
  const repo = makeRepository(savedScheduler);
  const repoService = makeRepositoryService(repo);
  const listUsersUseCase = makeListUsersUseCase(users);
  const updateUserUseCase = makeUpdateUserUseCase();

  const useCase = new CreateAccessSchedulerUseCase(
    mockLogger,
    repoService as any,
    listUsersUseCase as any,
    updateUserUseCase as any,
  );

  return { useCase, repo, repoService, listUsersUseCase, updateUserUseCase };
}

// ── name validation ───────────────────────────────────────────────────────────

describe('CreateAccessSchedulerUseCase — name validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateRequiredFields with name', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ name: 'Morning' } as any);
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      name: 'Morning',
    });
  });

  it('throws BadRequestException when name is missing', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new BadRequestException('name is required');
    });
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── conflict check ────────────────────────────────────────────────────────────

describe('CreateAccessSchedulerUseCase — conflict check', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls checkConflictByFieldName with name and caseInsensitive=true', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ name: 'Morning' } as any);
    expect(RepositoryUtils.checkConflictByFieldName).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'Morning',
        fieldName: 'name',
        caseInsensitive: true,
      }),
    );
  });
});

// ── creation ──────────────────────────────────────────────────────────────────

describe('CreateAccessSchedulerUseCase — creation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls repository.create with name and rest fields', async () => {
    const { useCase, repo } = makeUseCase();
    await useCase.execute({ name: 'Morning', isEnabled: true } as any);
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Morning', isEnabled: true }),
    );
  });

  it('calls RepositoryUtils.save with the created model', async () => {
    const { useCase, repo } = makeUseCase();
    const model = { name: 'Morning' };
    repo.create.mockReturnValue(model);
    await useCase.execute({ name: 'Morning' } as any);
    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({ entity: model }),
    );
  });
});

// ── user assignment ───────────────────────────────────────────────────────────

describe('CreateAccessSchedulerUseCase — user assignment', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does NOT call listUsersUseCase when userIds not provided', async () => {
    const { useCase, listUsersUseCase } = makeUseCase();
    await useCase.execute({ name: 'Morning' } as any);
    expect(listUsersUseCase.execute).not.toHaveBeenCalled();
  });

  it('does NOT call listUsersUseCase when userIds is empty', async () => {
    const { useCase, listUsersUseCase } = makeUseCase();
    await useCase.execute({ name: 'Morning', userIds: [] } as any);
    expect(listUsersUseCase.execute).not.toHaveBeenCalled();
  });

  it('calls listUsersUseCase with userIds when provided', async () => {
    const users = [{ id: 10 }, { id: 11 }];
    const { useCase, listUsersUseCase } = makeUseCase({ users });
    await useCase.execute({ name: 'Morning', userIds: [10, 11] } as any);
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ids: [10, 11] }),
    );
  });

  it('calls updateUserUseCase for each user with the scheduler id', async () => {
    const savedScheduler = makeScheduler({ id: 7 });
    const users = [{ id: 10 }, { id: 11 }];
    const { useCase, updateUserUseCase } = makeUseCase({
      savedScheduler,
      users,
    });
    await useCase.execute({ name: 'Morning', userIds: [10, 11] } as any);
    expect(updateUserUseCase.execute).toHaveBeenCalledTimes(2);
    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 10, accessSchedulerId: 7 }),
    );
    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 11, accessSchedulerId: 7 }),
    );
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('CreateAccessSchedulerUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: savedScheduler }', async () => {
    const saved = makeScheduler({ id: 42, name: 'Evening' });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(saved);
    const { useCase } = makeUseCase({ savedScheduler: saved });
    const result = await useCase.execute({ name: 'Evening' } as any);
    expect(result).toEqual({ data: saved });
  });
});
