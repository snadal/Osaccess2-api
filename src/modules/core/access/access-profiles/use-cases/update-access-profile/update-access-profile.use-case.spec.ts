import { BadRequestException, NotFoundException } from '@nestjs/common';

import { UpdateAccessProfileUseCase } from './update-access-profile.use-case';

/**
 * Unit tests for UpdateAccessProfileUseCase.
 *
 * Business rules:
 *  1. Requires id (BadRequestException)
 *  2. NotFoundException when getAccessProfile fails
 *  3. No-op early return when only id provided with no relations/fields
 *  4. Conflict check when name is being updated
 *  5. NotFoundException when building/floor/space/subSpace/user not all found
 *  6. Uses save() for relation updates; update() for simple field-only updates
 *  7. Returns updated access profile
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    checkConflictByFieldName: jest.fn(),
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

function makeProfile(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Original',
    description: null,
    isActive: true,
    extension: 'STAFF_MANAGEMENT',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    buildings: [],
    floors: [],
    spaces: [],
    subSpaces: [],
    users: [],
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

function makeGetAccessProfileUseCase(
  profile = makeProfile(),
  shouldThrow = false,
) {
  if (shouldThrow) {
    return {
      execute: jest.fn().mockRejectedValue(new NotFoundException('not found')),
    };
  }
  return { execute: jest.fn().mockResolvedValue({ data: profile }) };
}

function makeListBuildingsUseCase(buildings: any[] = []) {
  return { execute: jest.fn().mockResolvedValue({ data: buildings }) };
}

function makeListFloorsUseCase(floors: any[] = []) {
  return { execute: jest.fn().mockResolvedValue({ data: floors }) };
}

function makeListSpacesUseCase(spaces: any[] = []) {
  return { execute: jest.fn().mockResolvedValue({ data: spaces }) };
}

function makeListSubSpacesUseCase(subSpaces: any[] = []) {
  return { execute: jest.fn().mockResolvedValue({ data: subSpaces }) };
}

function makeListUsersUseCase(users: any[] = []) {
  return { execute: jest.fn().mockResolvedValue({ data: users }) };
}

function makeUseCase({
  existingProfile = makeProfile(),
  profileNotFound = false,
  buildings = [],
  floors = [],
  spaces = [],
  subSpaces = [],
  users = [],
  updatedProfile = makeProfile(),
}: {
  existingProfile?: any;
  profileNotFound?: boolean;
  buildings?: any[];
  floors?: any[];
  spaces?: any[];
  subSpaces?: any[];
  users?: any[];
  updatedProfile?: any;
} = {}) {
  (RepositoryUtils.save as jest.Mock).mockResolvedValue(updatedProfile);
  (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);

  const repo = makeRepository();
  const repoService = makeRepositoryService(repo);
  const getAccessProfileUseCase = makeGetAccessProfileUseCase(
    existingProfile,
    profileNotFound,
  );
  // For the reload after update(), return updatedProfile
  if (!profileNotFound) {
    getAccessProfileUseCase.execute
      .mockResolvedValueOnce({ data: existingProfile })
      .mockResolvedValue({ data: updatedProfile });
  }
  const listBuildingsUseCase = makeListBuildingsUseCase(buildings);
  const listFloorsUseCase = makeListFloorsUseCase(floors);
  const listSpacesUseCase = makeListSpacesUseCase(spaces);
  const listSubSpacesUseCase = makeListSubSpacesUseCase(subSpaces);
  const listUsersUseCase = makeListUsersUseCase(users);

  const useCase = new UpdateAccessProfileUseCase(
    repoService as any,
    mockLogger,
    getAccessProfileUseCase as any,
    listBuildingsUseCase as any,
    listFloorsUseCase as any,
    listSpacesUseCase as any,
    listSubSpacesUseCase as any,
    listUsersUseCase as any,
  );

  return {
    useCase,
    repo,
    repoService,
    getAccessProfileUseCase,
    listBuildingsUseCase,
    listFloorsUseCase,
    listSpacesUseCase,
    listSubSpacesUseCase,
    listUsersUseCase,
  };
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('UpdateAccessProfileUseCase — id validation', () => {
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

describe('UpdateAccessProfileUseCase — NotFoundException wrapping', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getAccessProfile fails', async () => {
    const { useCase } = makeUseCase({ profileNotFound: true });
    await expect(useCase.execute({ id: 999 } as any)).rejects.toThrow(
      NotFoundException,
    );
  });
});

// ── no-op early return ────────────────────────────────────────────────────────

describe('UpdateAccessProfileUseCase — no-op early return', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns existing profile when only id is provided with no other data', async () => {
    const existing = makeProfile({ id: 1, name: 'Original' });
    const { useCase } = makeUseCase({ existingProfile: existing });
    const result = await useCase.execute({ id: 1 } as any);
    expect(result).toEqual({ data: existing });
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });
});

// ── conflict check on name ────────────────────────────────────────────────────

describe('UpdateAccessProfileUseCase — name conflict check', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls checkConflictByFieldName when name is being updated', async () => {
    const { useCase, repo } = makeUseCase();
    await useCase.execute({ id: 1, name: 'New Name' } as any);
    expect(RepositoryUtils.checkConflictByFieldName).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'New Name',
        fieldName: 'name',
        caseInsensitive: true,
        excludeId: 1,
      }),
    );
  });

  it('does NOT call checkConflictByFieldName when name is not provided', async () => {
    const { useCase } = makeUseCase({ buildings: [{ id: 5 }] });
    await useCase.execute({ id: 1, buildingIds: [5] } as any);
    expect(RepositoryUtils.checkConflictByFieldName).not.toHaveBeenCalled();
  });
});

// ── entity NotFoundException ──────────────────────────────────────────────────

describe('UpdateAccessProfileUseCase — entity NotFoundException', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when not all requested buildings are found', async () => {
    // Request 2 buildings but only 1 returned
    const { useCase, listBuildingsUseCase } = makeUseCase({
      buildings: [{ id: 5 }],
    });
    listBuildingsUseCase.execute.mockResolvedValue({ data: [{ id: 5 }] });
    await expect(
      useCase.execute({ id: 1, buildingIds: [5, 6] } as any),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException when not all requested floors are found', async () => {
    const { useCase, listFloorsUseCase } = makeUseCase();
    listFloorsUseCase.execute.mockResolvedValue({ data: [{ id: 10 }] });
    await expect(
      useCase.execute({ id: 1, floorIds: [10, 11] } as any),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException when not all requested users are found', async () => {
    const { useCase, listUsersUseCase } = makeUseCase();
    listUsersUseCase.execute.mockResolvedValue({ data: [{ id: 100 }] });
    await expect(
      useCase.execute({ id: 1, userIds: [100, 101] } as any),
    ).rejects.toThrow(NotFoundException);
  });

  it('clears all relations when empty arrays provided', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ id: 1, buildingIds: [] } as any);
    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({ buildings: [] }),
      }),
    );
  });
});

// ── save vs update strategy ───────────────────────────────────────────────────

describe('UpdateAccessProfileUseCase — save vs update strategy', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses save() when buildingIds relation is being updated', async () => {
    const buildings = [{ id: 5 }];
    const { useCase, listBuildingsUseCase } = makeUseCase({ buildings });
    listBuildingsUseCase.execute.mockResolvedValue({ data: buildings });
    await useCase.execute({ id: 1, buildingIds: [5] } as any);
    expect(RepositoryUtils.save).toHaveBeenCalled();
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });

  it('uses update() when only simple fields are updated', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ id: 1, name: 'New Name' } as any);
    expect(RepositoryUtils.update).toHaveBeenCalled();
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('UpdateAccessProfileUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: updatedProfile } after save', async () => {
    const updated = makeProfile({ id: 1, name: 'Updated' });
    const buildings = [{ id: 5 }];
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(updated);
    const { useCase, listBuildingsUseCase } = makeUseCase({
      updatedProfile: updated,
      buildings,
    });
    listBuildingsUseCase.execute.mockResolvedValue({ data: buildings });
    const result = await useCase.execute({ id: 1, buildingIds: [5] } as any);
    expect(result).toEqual({ data: updated });
  });
});
