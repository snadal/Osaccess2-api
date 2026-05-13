import { NotFoundException } from '@nestjs/common';

import { UpdateAccessSchedulerUseCase } from './update-access-scheduler.use-case';

/**
 * Unit tests for UpdateAccessSchedulerUseCase.
 *
 * Business rules:
 *  1. Requires id (ValidationUtils.validateRequiredFields)
 *  2. NotFoundException wrapping when scheduler not found
 *  3. Returns existing scheduler when nothing to update
 *  4. Validates name conflict (checkConflictByFieldName)
 *  5. When userIds provided: diffs current vs new, removes scheduler from removed users,
 *     adds scheduler to new users; throws NotFoundException if any user not found
 *  6. Returns updated scheduler
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    update: jest.fn(),
    checkConflictByFieldName: jest.fn(),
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

function makeUser(overrides: Partial<any> = {}): any {
  return { id: 1, name: 'User', ...overrides };
}

function makeRepository() {
  return {
    createQueryBuilder: jest.fn(),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeGetAccessSchedulerUseCase(schedulers: any[]) {
  const execute = jest.fn();
  schedulers.forEach(s => execute.mockResolvedValueOnce({ data: s }));
  return { execute };
}

function makeListUsersUseCase(users: any[] = []) {
  return {
    execute: jest.fn().mockResolvedValue({ data: users }),
  };
}

function makeUpdateUserUseCase() {
  return { execute: jest.fn().mockResolvedValue({}) };
}

function makeUseCase(
  getAccessSchedulerUseCase: any,
  listUsersUseCase = makeListUsersUseCase(),
  updateUserUseCase = makeUpdateUserUseCase(),
  repoService = makeRepositoryService(),
) {
  return new UpdateAccessSchedulerUseCase(
    mockLogger,
    repoService as any,
    getAccessSchedulerUseCase,
    listUsersUseCase as any,
    updateUserUseCase as any,
  );
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('UpdateAccessSchedulerUseCase — id validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateRequiredFields with id', async () => {
    const scheduler = makeScheduler();
    const updatedScheduler = makeScheduler();
    const getUseCase = makeGetAccessSchedulerUseCase([
      scheduler,
      updatedScheduler,
    ]);
    const useCase = makeUseCase(getUseCase);
    await useCase.execute({ id: 1 });
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      id: 1,
    });
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('UpdateAccessSchedulerUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getAccessSchedulerUseCase throws', async () => {
    const getUseCase = {
      execute: jest.fn().mockRejectedValue(new NotFoundException('not found')),
    };
    const useCase = makeUseCase(getUseCase);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('logs warning when scheduler not found', async () => {
    const getUseCase = {
      execute: jest.fn().mockRejectedValue(new Error('not found')),
    };
    const useCase = makeUseCase(getUseCase);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow();
    expect(mockLogger.warn).toHaveBeenCalled();
  });
});

// ── no-op ─────────────────────────────────────────────────────────────────────

describe('UpdateAccessSchedulerUseCase — no-op when nothing to update', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns existing scheduler when only id is provided', async () => {
    const scheduler = makeScheduler({ id: 1 });
    const getUseCase = makeGetAccessSchedulerUseCase([scheduler]);
    const useCase = makeUseCase(getUseCase);
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual({ data: scheduler });
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });
});

// ── name conflict ─────────────────────────────────────────────────────────────

describe('UpdateAccessSchedulerUseCase — name conflict validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls checkConflictByFieldName when name is provided', async () => {
    const scheduler = makeScheduler({ id: 1 });
    const updatedScheduler = makeScheduler({ id: 1, name: 'Evening' });
    const getUseCase = makeGetAccessSchedulerUseCase([
      scheduler,
      updatedScheduler,
    ]);
    const useCase = makeUseCase(getUseCase);
    await useCase.execute({ id: 1, name: 'Evening' });
    expect(RepositoryUtils.checkConflictByFieldName).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'Evening',
        fieldName: 'name',
        excludeId: 1,
      }),
    );
  });

  it('does NOT call checkConflictByFieldName when name is not provided', async () => {
    const scheduler = makeScheduler({ id: 1 });
    const updatedScheduler = makeScheduler({ id: 1 });
    const getUseCase = makeGetAccessSchedulerUseCase([
      scheduler,
      updatedScheduler,
    ]);
    const useCase = makeUseCase(getUseCase);
    await useCase.execute({ id: 1, isEnabled: true });
    expect(RepositoryUtils.checkConflictByFieldName).not.toHaveBeenCalled();
  });
});

// ── user assignment ───────────────────────────────────────────────────────────

describe('UpdateAccessSchedulerUseCase — user assignment', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls updateUserUseCase to assign scheduler to new users', async () => {
    const scheduler = makeScheduler({ id: 1 });
    // getAccessSchedulerUseCase calls: get existing, get with includeUsers, get updated
    const schedulerWithUsers = { ...makeScheduler({ id: 1 }), users: [] };
    const updatedScheduler = makeScheduler({ id: 1 });
    const getUseCase = makeGetAccessSchedulerUseCase([
      scheduler,
      schedulerWithUsers,
      updatedScheduler,
    ]);

    const listUsersUseCase = makeListUsersUseCase([makeUser({ id: 10 })]);
    const updateUserUseCase = makeUpdateUserUseCase();
    const useCase = makeUseCase(
      getUseCase,
      listUsersUseCase,
      updateUserUseCase,
    );

    await useCase.execute({ id: 1, userIds: [10] });

    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 10, accessSchedulerId: 1 }),
    );
  });

  it('calls updateUserUseCase to remove scheduler from removed users', async () => {
    const scheduler = makeScheduler({ id: 1 });
    const schedulerWithUsers = {
      ...makeScheduler({ id: 1 }),
      users: [makeUser({ id: 10 })],
    };
    const updatedScheduler = makeScheduler({ id: 1 });
    const getUseCase = makeGetAccessSchedulerUseCase([
      scheduler,
      schedulerWithUsers,
      updatedScheduler,
    ]);

    const listUsersUseCase = makeListUsersUseCase([makeUser({ id: 10 })]);
    const updateUserUseCase = makeUpdateUserUseCase();
    const useCase = makeUseCase(
      getUseCase,
      listUsersUseCase,
      updateUserUseCase,
    );

    // Remove user 10 from scheduler (new list is empty)
    await useCase.execute({ id: 1, userIds: [] });

    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 10, accessSchedulerId: null }),
    );
  });

  it('throws NotFoundException when a userToAdd is not found', async () => {
    const scheduler = makeScheduler({ id: 1 });
    const schedulerWithUsers = { ...makeScheduler({ id: 1 }), users: [] };
    const getUseCase = makeGetAccessSchedulerUseCase([
      scheduler,
      schedulerWithUsers,
    ]);

    // Returns only 1 user, but we requested 2
    const listUsersUseCase = makeListUsersUseCase([makeUser({ id: 10 })]);
    const useCase = makeUseCase(getUseCase, listUsersUseCase);

    await expect(useCase.execute({ id: 1, userIds: [10, 99] })).rejects.toThrow(
      NotFoundException,
    );
  });
});
