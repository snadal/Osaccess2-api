import { UnprocessableEntityException } from '@nestjs/common';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { CreateAccessPolicyUseCase } from './create-access-policy.use-case';

/**
 * Unit tests for CreateAccessPolicyUseCase.
 *
 * Business rules:
 *  1. createdById comes from requestContext.currentUser
 *  2. Requires createdById and ownerId (UnprocessableEntityException when not found)
 *  3. Staff users may only have ONE active access policy
 *  4. ACCESS_PROFILE_BASED requires owner to have an accessProfileId
 *  5. Date range validation: validFrom must be before validTo
 *  6. INDIVIDUAL with no entities skips lockSlot validation
 *  7. Entities present → lockSlots must exist and have locks
 *  8. Returns saved access policy
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
    validateNonEmptyArray: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

// Note: create-access-policy.use-case imports RepositoryUtils from the barrel
// AND ValidationUtils from the direct path — the barrel mock above covers RepositoryUtils.save

import { RepositoryUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Alice',
    email: 'alice@test.com',
    extension: null,
    accessProfileId: null,
    accessProfile: null,
    ownedAccessPolicies: [],
    ...overrides,
  };
}

function makeAccessProfile(overrides: Partial<any> = {}): any {
  return {
    id: 5,
    name: 'Profile',
    buildings: [],
    floors: [],
    spaces: [],
    subSpaces: [],
    ...overrides,
  };
}

function makeSavedPolicy(overrides: Partial<any> = {}): any {
  return {
    id: 10,
    type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
    ...overrides,
  };
}

function makeLockSlot(overrides: Partial<any> = {}): any {
  return { id: 20, lock: { id: 30 }, ...overrides };
}

interface MakeUseCaseOptions {
  currentUser?: any;
  createdByUser?: any;
  ownerUser?: any;
  createdByNotFound?: boolean;
  ownerNotFound?: boolean;
  accessProfile?: any;
  accessProfileNotFound?: boolean;
  lockSlots?: any[];
  spaces?: any[];
  subSpaces?: any[];
  savedPolicy?: any;
}

function makeUseCase({
  currentUser = { id: 99 },
  createdByUser = makeUser({ id: 99 }),
  ownerUser = makeUser({ id: 1 }),
  createdByNotFound = false,
  ownerNotFound = false,
  accessProfile = makeAccessProfile(),
  accessProfileNotFound = false,
  lockSlots = [makeLockSlot()],
  spaces = [],
  subSpaces = [],
  savedPolicy = makeSavedPolicy(),
}: MakeUseCaseOptions = {}) {
  const requestContext = { currentUser } as any;

  // getUserUseCase: first call is createdBy, second is owner
  const getUserUseCase = {
    execute: jest.fn().mockImplementation(async ({ id }: { id: number }) => {
      if (id === currentUser?.id) {
        if (createdByNotFound) {
          throw new Error('not found');
        }
        return { data: createdByUser };
      }
      if (ownerNotFound) {
        throw new Error('not found');
      }
      return { data: ownerUser };
    }),
  };

  const getAccessProfileUseCase = {
    execute: jest.fn().mockImplementation(async () => {
      if (accessProfileNotFound) {
        throw new Error('not found');
      }
      return { data: accessProfile };
    }),
  };

  const getSpaceListUseCase = {
    execute: jest.fn().mockResolvedValue({ data: spaces }),
  };

  const listSubSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: subSpaces }),
  };

  const listLockSlotsUseCase = {
    execute: jest.fn().mockResolvedValue({ data: lockSlots }),
  };

  const deleteAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ success: true }),
  };

  const savedPolicyModel = {
    ...savedPolicy,
    buildings: [],
    floors: [],
    spaces: [],
    subSpaces: [],
  };
  (RepositoryUtils.save as jest.Mock).mockResolvedValue(savedPolicy);
  const repo = {
    create: jest.fn().mockReturnValue(savedPolicyModel),
    findOne: jest.fn().mockResolvedValue(savedPolicyModel),
    createQueryBuilder: jest.fn().mockReturnValue({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    }),
    metadata: { columns: [], relations: [] },
  };

  const repositoryService = {
    getRepository: jest.fn().mockResolvedValue(repo),
  };

  const useCase = new CreateAccessPolicyUseCase(
    requestContext,
    repositoryService as any,
    mockLogger,
    getUserUseCase as any,
    getSpaceListUseCase as any,
    listSubSpacesUseCase as any,
    listLockSlotsUseCase as any,
    getAccessProfileUseCase as any,
    deleteAccessPolicyUseCase as any,
  );

  return {
    useCase,
    getUserUseCase,
    getAccessProfileUseCase,
    getSpaceListUseCase,
    listSubSpacesUseCase,
    listLockSlotsUseCase,
  };
}

const BASE_DTO: any = { ownerId: 1 };

// ── createdById validation ────────────────────────────────────────────────────

describe('CreateAccessPolicyUseCase — createdById validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses currentUser.id as createdById and executes successfully', async () => {
    const { useCase } = makeUseCase({ currentUser: { id: 99 } });
    await expect(useCase.execute(BASE_DTO)).resolves.toBeDefined();
  });

  it('throws when createdById is null (no currentUser)', async () => {
    const { useCase } = makeUseCase({ currentUser: null });
    // ValidationUtils.validateRequiredFields throws BadRequestException when createdById is null
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow();
  });
});

// ── user loading ──────────────────────────────────────────────────────────────

describe('CreateAccessPolicyUseCase — user loading', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when createdBy user not found', async () => {
    const { useCase } = makeUseCase({ createdByNotFound: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('throws UnprocessableEntityException when owner user not found', async () => {
    const { useCase } = makeUseCase({ ownerNotFound: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});

// ── staff one-policy rule ─────────────────────────────────────────────────────

describe('CreateAccessPolicyUseCase — staff one-policy rule', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when staff owner already has an active policy', async () => {
    const staffOwner = makeUser({
      id: 1,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
      ownedAccessPolicies: [{ id: 5, isActive: true }],
    });
    const { useCase } = makeUseCase({ ownerUser: staffOwner });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('does NOT throw when staff owner has no active policies', async () => {
    const staffOwner = makeUser({
      id: 1,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
      ownedAccessPolicies: [],
    });
    const { useCase } = makeUseCase({ ownerUser: staffOwner });
    await expect(useCase.execute(BASE_DTO)).resolves.toBeDefined();
  });

  it('does NOT throw when non-staff owner has an existing policy', async () => {
    const owner = makeUser({
      id: 1,
      extension: null,
      ownedAccessPolicies: [{ id: 5, isActive: true }],
    });
    const { useCase } = makeUseCase({ ownerUser: owner });
    await expect(useCase.execute(BASE_DTO)).resolves.toBeDefined();
  });
});

// ── ACCESS_PROFILE_BASED validation ──────────────────────────────────────────

describe('CreateAccessPolicyUseCase — ACCESS_PROFILE_BASED validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when ACCESS_PROFILE_BASED with owner that has no accessProfileId (empty entities)', async () => {
    const owner = makeUser({
      id: 1,
      accessProfileId: null,
      accessProfile: null,
    });
    const { useCase } = makeUseCase({ ownerUser: owner });
    // When no accessProfileId, access profile loading is skipped.
    // validateNonEmptyArray is then called with empty entities → throws BadRequestException
    await expect(
      useCase.execute({
        ownerId: 1,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
      } as any),
    ).rejects.toThrow();
  });

  it('throws UnprocessableEntityException when ACCESS_PROFILE_BASED and accessProfile not found', async () => {
    const owner = makeUser({ id: 1, accessProfileId: 5 });
    const { useCase } = makeUseCase({
      ownerUser: owner,
      accessProfileNotFound: true,
    });
    await expect(
      useCase.execute({
        ownerId: 1,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
      } as any),
    ).rejects.toThrow(UnprocessableEntityException);
  });
});

// ── date range validation ─────────────────────────────────────────────────────

describe('CreateAccessPolicyUseCase — date range validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when validFrom is after validTo', async () => {
    const { useCase } = makeUseCase();
    const validFrom = new Date('2025-06-01');
    const validTo = new Date('2025-01-01');
    await expect(
      useCase.execute({ ownerId: 1, validFrom, validTo } as any),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when validFrom equals validTo', async () => {
    const { useCase } = makeUseCase();
    const date = new Date('2025-06-01');
    await expect(
      useCase.execute({ ownerId: 1, validFrom: date, validTo: date } as any),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('does NOT throw when validFrom is before validTo', async () => {
    const { useCase } = makeUseCase();
    const validFrom = new Date('2025-01-01');
    const validTo = new Date('2026-01-01');
    await expect(
      useCase.execute({ ownerId: 1, validFrom, validTo } as any),
    ).resolves.toBeDefined();
  });
});

// ── lockSlot validation ───────────────────────────────────────────────────────

describe('CreateAccessPolicyUseCase — lockSlot validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does NOT call listLockSlotsUseCase when INDIVIDUAL with no entities', async () => {
    const { useCase, listLockSlotsUseCase } = makeUseCase();
    await useCase.execute(BASE_DTO);
    expect(listLockSlotsUseCase.execute).not.toHaveBeenCalled();
  });

  it('throws UnprocessableEntityException when lockSlots are empty for entities', async () => {
    const { useCase } = makeUseCase({ spaces: [{ id: 30 }], lockSlots: [] });
    await expect(
      useCase.execute({ ownerId: 1, spaceIds: [30] } as any),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when lockSlots have no locks', async () => {
    const lockSlotsNoLock = [{ id: 20, lock: null, lockId: null }];
    const { useCase } = makeUseCase({
      spaces: [{ id: 30 }],
      lockSlots: lockSlotsNoLock,
    });
    await expect(
      useCase.execute({ ownerId: 1, spaceIds: [30] } as any),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('accepts lockSlots with lockId when lock relation is not loaded', async () => {
    const lockSlotsWithLockIdOnly = [{ id: 20, lockId: 30, lock: null }];
    const { useCase } = makeUseCase({
      spaces: [{ id: 30 }],
      lockSlots: lockSlotsWithLockIdOnly,
    });
    await expect(
      useCase.execute({ ownerId: 1, spaceIds: [30] } as any),
    ).resolves.toBeDefined();
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('CreateAccessPolicyUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: persistedAccessPolicy }', async () => {
    const policy = makeSavedPolicy({ id: 42 });
    const { useCase } = makeUseCase({ savedPolicy: policy });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(policy);
    const result = await useCase.execute(BASE_DTO);
    expect(result.data.id).toBe(42);
    expect(result.data.type).toBe(ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL);
  });

  it('assigns createdBy and owner to the access policy model', async () => {
    const createdBy = makeUser({ id: 99 });
    const owner = makeUser({ id: 1 });
    const { useCase } = makeUseCase({
      createdByUser: createdBy,
      ownerUser: owner,
    });
    await useCase.execute(BASE_DTO);
    const savedModel = (RepositoryUtils.save as jest.Mock).mock.calls[0][0]
      .entity;
    expect(savedModel.createdBy).toEqual(createdBy);
    expect(savedModel.owner).toEqual(owner);
  });

  it('persists validFrom and validTo on the access policy model', async () => {
    const { useCase } = makeUseCase();
    const validFrom = new Date('2026-06-05T12:00:00.000Z');
    const validTo = new Date('2026-06-07T10:00:00.000Z');
    await useCase.execute({
      ownerId: 1,
      validFrom,
      validTo,
    } as any);
    const savedModel = (RepositoryUtils.save as jest.Mock).mock.calls[0][0]
      .entity;
    expect(savedModel.validFrom).toEqual(validFrom);
    expect(savedModel.validTo).toEqual(validTo);
  });
});
