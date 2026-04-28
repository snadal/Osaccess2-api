import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';

import { UpdateAccessPolicyUseCase } from './update-access-policy.use-case';

/**
 * Unit tests for UpdateAccessPolicyUseCase.
 *
 * Business rules:
 *  1. Requires id (BadRequestException)
 *  2. NotFoundException when getAccessPolicyUseCase fails
 *  3. No-op early return when no data to update
 *  4. UnprocessableEntityException when changing to ACCESS_PROFILE_BASED but owner lacks accessProfile
 *  5. Uses save() for relation updates; update() + reload for field-only updates
 *  6. Returns updated access policy
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn(),
    update: jest.fn(),
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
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

function makePolicy(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
    ownerId: 10,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    buildings: [],
    floors: [],
    spaces: [],
    subSpaces: [],
    ...overrides,
  };
}

function makeOwner(overrides: Partial<any> = {}): any {
  return { id: 10, accessProfileId: null, accessProfile: null, ...overrides };
}

function makeAccessProfile(overrides: Partial<any> = {}): any {
  return {
    id: 5,
    buildings: [{ id: 1 }],
    floors: [],
    spaces: [],
    subSpaces: [],
    ...overrides,
  };
}

function makeRepository() {
  return {
    create: jest.fn(),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo), _repo: repo };
}

function makeUseCase({
  existingPolicy = makePolicy(),
  policyNotFound = false,
  ownerUser = makeOwner(),
  ownerNotFound = false,
  accessProfile = makeAccessProfile(),
  accessProfileNotFound = false,
  updatedPolicy = makePolicy({ name: 'Updated' }),
  buildings = [],
  floors = [],
  spaces = [],
  subSpaces = [],
}: {
  existingPolicy?: any;
  policyNotFound?: boolean;
  ownerUser?: any;
  ownerNotFound?: boolean;
  accessProfile?: any;
  accessProfileNotFound?: boolean;
  updatedPolicy?: any;
  buildings?: any[];
  floors?: any[];
  spaces?: any[];
  subSpaces?: any[];
} = {}) {
  (RepositoryUtils.save as jest.Mock).mockResolvedValue(updatedPolicy);
  (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);

  const getAccessPolicyUseCase = {
    execute: jest
      .fn()
      .mockImplementationOnce(async () => {
        if (policyNotFound) {
          throw new NotFoundException('not found');
        }
        return { data: existingPolicy };
      })
      .mockResolvedValue({ data: updatedPolicy }),
  };

  const getUserUseCase = {
    execute: jest.fn().mockImplementation(async () => {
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

  const listBuildingsUseCase = {
    execute: jest.fn().mockResolvedValue({ data: buildings }),
  };
  const listFloorsUseCase = {
    execute: jest.fn().mockResolvedValue({ data: floors }),
  };
  const listSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: spaces }),
  };
  const listSubSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: subSpaces }),
  };

  const repo = makeRepository();
  const repoService = makeRepositoryService(repo);

  const useCase = new UpdateAccessPolicyUseCase(
    repoService as any,
    mockLogger,
    getAccessPolicyUseCase as any,
    getUserUseCase as any,
    getAccessProfileUseCase as any,
    listBuildingsUseCase as any,
    listFloorsUseCase as any,
    listSpacesUseCase as any,
    listSubSpacesUseCase as any,
  );

  return {
    useCase,
    repo,
    repoService,
    getAccessPolicyUseCase,
    getUserUseCase,
    getAccessProfileUseCase,
    listBuildingsUseCase,
    listFloorsUseCase,
    listSpacesUseCase,
    listSubSpacesUseCase,
  };
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('UpdateAccessPolicyUseCase — id validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when id is missing', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new BadRequestException('id is required');
    });
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── NotFoundException wrapping ────────────────────────────────────────────────

describe('UpdateAccessPolicyUseCase — NotFoundException wrapping', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when access policy not found', async () => {
    const { useCase } = makeUseCase({ policyNotFound: true });
    await expect(useCase.execute({ id: 999 } as any)).rejects.toThrow(
      NotFoundException,
    );
  });
});

// ── no-op early return ────────────────────────────────────────────────────────

describe('UpdateAccessPolicyUseCase — no-op early return', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns existing policy when only id provided with no updates', async () => {
    const existing = makePolicy({ id: 1 });
    const { useCase } = makeUseCase({ existingPolicy: existing });
    const result = await useCase.execute({ id: 1 } as any);
    expect(result).toEqual({ data: existing });
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });
});

// ── ACCESS_PROFILE_BASED transition ──────────────────────────────────────────

describe('UpdateAccessPolicyUseCase — ACCESS_PROFILE_BASED transition', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when changing to ACCESS_PROFILE_BASED with no owner accessProfile', async () => {
    const existing = makePolicy({
      id: 1,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
    });
    const owner = makeOwner({ id: 10, accessProfileId: null });
    const { useCase } = makeUseCase({
      existingPolicy: existing,
      ownerUser: owner,
    });
    await expect(
      useCase.execute({
        id: 1,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
      } as any),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('loads access profile and uses its entities when changing to ACCESS_PROFILE_BASED', async () => {
    const existing = makePolicy({
      id: 1,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
    });
    const owner = makeOwner({ id: 10, accessProfileId: 5 });
    const profile = makeAccessProfile({
      id: 5,
      buildings: [{ id: 100 }],
      spaces: [{ id: 200 }],
    });
    const { useCase, getAccessProfileUseCase } = makeUseCase({
      existingPolicy: existing,
      ownerUser: owner,
      accessProfile: profile,
    });
    await useCase.execute({
      id: 1,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
    } as any);
    expect(getAccessProfileUseCase.execute).toHaveBeenCalledWith({ id: 5 });
    // save() is called with type update (no relation arrays in DTO, but type changed)
    expect(RepositoryUtils.update).toHaveBeenCalled();
  });
});

// ── entity updates ────────────────────────────────────────────────────────────

describe('UpdateAccessPolicyUseCase — entity updates', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses save() when buildingIds relation is updated', async () => {
    const buildings = [{ id: 50 }];
    const { useCase, listBuildingsUseCase } = makeUseCase({ buildings });
    listBuildingsUseCase.execute.mockResolvedValue({ data: buildings });
    await useCase.execute({ id: 1, buildingIds: [50] } as any);
    expect(RepositoryUtils.save).toHaveBeenCalled();
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });

  it('sets buildingIds to empty array when empty array provided', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ id: 1, buildingIds: [] } as any);
    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({ buildings: [] }),
      }),
    );
  });

  it('uses update() for simple field updates', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ id: 1, validFrom: new Date('2025-01-01') } as any);
    expect(RepositoryUtils.update).toHaveBeenCalled();
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('UpdateAccessPolicyUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: updatedPolicy } after relation save', async () => {
    const updated = makePolicy({ id: 1, validFrom: new Date('2025-01-01') });
    const buildings = [{ id: 50 }];
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(updated);
    const { useCase, listBuildingsUseCase } = makeUseCase({
      updatedPolicy: updated,
      buildings,
    });
    listBuildingsUseCase.execute.mockResolvedValue({ data: buildings });
    const result = await useCase.execute({ id: 1, buildingIds: [50] } as any);
    expect(result).toEqual({ data: updated });
  });

  it('returns { data: updatedPolicy } after field-only update', async () => {
    const updated = makePolicy({ id: 1, validFrom: new Date('2025-02-01') });
    const { useCase } = makeUseCase({ updatedPolicy: updated });
    const result = await useCase.execute({
      id: 1,
      validFrom: new Date('2025-02-01'),
    } as any);
    expect(result).toEqual({ data: updated });
  });
});
