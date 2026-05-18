import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetUserUseCase } from './get-user.use-case';

/**
 * Unit tests for GetUserUseCase.
 *
 * Business rules:
 *  1. Requires id OR email OR omnilockUsername (BadRequestException if none)
 *  2. NotFoundException when not found (identifier in message differs by lookup type)
 *  3. Returns { data: user } on success
 *  4. Calls applySensitiveFields only when includeSensitiveFields=true
 *     (sensitive fields: password, omnilockUsername, omnilockPassword)
 *  5. Applies active filter, field selection, relations via RepositoryUtils
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applySensitiveFields: jest.fn(),
    applyRelations: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

jest.mock('../../utils/apply-user-relations', () => ({
  USER_QUERY_ALIAS: 'appUser',
  applyUserRelations: jest.fn(),
}));

import { RepositoryUtils } from 'src/shared/common/utils';

import { USER_ENTITY_INCLUDE_ENUM } from '../../entities/user.entity';
import { applyUserRelations } from '../../utils/apply-user-relations';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeQueryBuilder() {
  return {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
  };
}

function makeRepository() {
  const qb = makeQueryBuilder();
  return {
    createQueryBuilder: jest.fn().mockReturnValue(qb),
    metadata: { columns: [], relations: [] },
    _qb: qb,
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return {
    getRepository: jest.fn().mockResolvedValue(repo),
    _repo: repo,
  };
}

function makeUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    email: 'user@test.com',
    name: 'Test User',
    isActive: true,
    ...overrides,
  };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new GetUserUseCase(repoService as any, mockLogger);
}

// ── input validation ──────────────────────────────────────────────────────────

describe('GetUserUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when no identifier is provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('does not throw when id is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });

  it('does not throw when email is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ email: 'user@test.com' }),
    ).resolves.toBeDefined();
  });

  it('does not throw when omnilockUsername is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ omnilockUsername: 'user123' }),
    ).resolves.toBeDefined();
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('GetUserUseCase — not found', () => {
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

  it('throws NotFoundException when not found by email', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ email: 'missing@test.com' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('error message includes email when querying by email', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ email: 'missing@test.com' }),
    ).rejects.toThrow('missing@test.com');
  });

  it('throws NotFoundException when not found by omnilockUsername', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ omnilockUsername: 'nope' })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes omnilockUsername when querying by omnilockUsername', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ omnilockUsername: 'nope' })).rejects.toThrow(
      'nope',
    );
  });
});

// ── successful retrieval ──────────────────────────────────────────────────────

describe('GetUserUseCase — successful retrieval', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: user } on success', async () => {
    const user = makeUser({ id: 7 });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      user,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 7 });
    expect(result).toEqual({ data: user });
  });

  it('calls RepositoryUtils.applyActiveFilter', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyFieldSelection', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyFieldSelection).toHaveBeenCalled();
  });

  it('calls applyUserRelations', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(applyUserRelations).toHaveBeenCalled();
  });

  it('does not hydrate relations when includeRelations is omitted', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();

    await useCase.execute({ id: 1 });

    expect(applyUserRelations).toHaveBeenCalledWith(
      expect.objectContaining({
        includeRelations: undefined,
      }),
    );
  });

  it('passes ROLE in includeRelations when requested', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();

    await useCase.execute({
      id: 1,
      includeRelations: [USER_ENTITY_INCLUDE_ENUM.ROLE],
    });

    const applyUserRelationsCall = (
      applyUserRelations as jest.Mock
    ).mock.calls.at(-1)?.[0];
    expect(applyUserRelationsCall.includeRelations).toEqual([
      USER_ENTITY_INCLUDE_ENUM.ROLE,
    ]);
  });
});

// ── sensitive fields ──────────────────────────────────────────────────────────

describe('GetUserUseCase — sensitive fields', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does NOT call applySensitiveFields by default', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applySensitiveFields).not.toHaveBeenCalled();
  });

  it('calls applySensitiveFields when includeSensitiveFields=true', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeUser(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1, includeSensitiveFields: true });
    expect(RepositoryUtils.applySensitiveFields).toHaveBeenCalledWith(
      expect.objectContaining({
        sensitiveFields: expect.arrayContaining([
          'password',
          'omnilockUsername',
          'omnilockPassword',
        ]),
      }),
    );
  });
});
