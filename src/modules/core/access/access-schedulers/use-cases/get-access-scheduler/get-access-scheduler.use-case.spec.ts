import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetAccessSchedulerUseCase } from './get-access-scheduler.use-case';

/**
 * Unit tests for GetAccessSchedulerUseCase.
 *
 * Business rules:
 *  1. Requires id OR name (BadRequestException if neither)
 *  2. NotFoundException when not found (message includes identifier)
 *  3. Returns { data: scheduler } on success
 *  4. When includeUsers=true, loads users via a second query and merges them
 *  5. Applies active filter, field selection, relations via RepositoryUtils
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeSchedulerQueryBuilder() {
  return {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
  };
}

function makeUserQueryBuilder() {
  return {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
  };
}

function makeSchedulerRepository() {
  const sqb = makeSchedulerQueryBuilder();
  return {
    createQueryBuilder: jest.fn().mockReturnValue(sqb),
    metadata: { columns: [], relations: [] },
    _sqb: sqb,
  };
}

function makeUserRepository(users: any[] = []) {
  const uqb = makeUserQueryBuilder();
  (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
    users,
    users.length,
  ]);
  return {
    createQueryBuilder: jest.fn().mockReturnValue(uqb),
    metadata: { columns: [], relations: [] },
    _uqb: uqb,
  };
}

function makeRepositoryService(
  schedulerRepo = makeSchedulerRepository(),
  userRepo = makeUserRepository(),
) {
  return {
    getRepository: jest
      .fn()
      .mockResolvedValueOnce(schedulerRepo)
      .mockResolvedValueOnce(userRepo),
    _schedulerRepo: schedulerRepo,
    _userRepo: userRepo,
  };
}

function makeScheduler(overrides: Partial<any> = {}): any {
  return { id: 1, name: 'Morning', isActive: true, ...overrides };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new GetAccessSchedulerUseCase(mockLogger, repoService as any);
}

// ── input validation ──────────────────────────────────────────────────────────

describe('GetAccessSchedulerUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when neither id nor name is provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('does not throw when id is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeScheduler(),
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });

  it('does not throw when name is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeScheduler(),
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ name: 'Morning' })).resolves.toBeDefined();
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('GetAccessSchedulerUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when not found by id', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes id when querying by id', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 42 })).rejects.toThrow('42');
  });

  it('throws NotFoundException when not found by name', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ name: 'Missing' })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes name when querying by name', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ name: 'Missing' })).rejects.toThrow(
      'Missing',
    );
  });
});

// ── successful retrieval ──────────────────────────────────────────────────────

describe('GetAccessSchedulerUseCase — successful retrieval', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: scheduler } on success', async () => {
    const scheduler = makeScheduler({ id: 5 });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      scheduler,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 5 });
    expect(result).toEqual({ data: scheduler });
  });

  it('calls RepositoryUtils.applyActiveFilter', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeScheduler(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalled();
  });
});

// ── includeUsers ──────────────────────────────────────────────────────────────

describe('GetAccessSchedulerUseCase — includeUsers', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does NOT load users when includeUsers is false', async () => {
    const scheduler = makeScheduler();
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      scheduler,
    );
    const userRepo = makeUserRepository();
    const repoService = makeRepositoryService(
      makeSchedulerRepository(),
      userRepo,
    );
    const useCase = makeUseCase(repoService);
    const result = await useCase.execute({ id: 1, includeUsers: false });
    expect(result.data).toEqual(scheduler);
    expect((result.data as any).users).toBeUndefined();
  });

  it('merges users into response when includeUsers=true', async () => {
    const scheduler = makeScheduler({ id: 1 });
    const users = [{ id: 10 }, { id: 11 }];
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      scheduler,
    );
    const userRepo = makeUserRepository(users);
    const repoService = makeRepositoryService(
      makeSchedulerRepository(),
      userRepo,
    );
    const useCase = makeUseCase(repoService);
    const result = await useCase.execute({ id: 1, includeUsers: true });
    expect((result.data as any).users).toEqual(users);
  });
});
