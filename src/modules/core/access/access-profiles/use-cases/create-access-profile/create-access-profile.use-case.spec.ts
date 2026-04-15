import { BadRequestException } from '@nestjs/common';

import { CreateAccessProfileUseCase } from './create-access-profile.use-case';

/**
 * Unit tests for CreateAccessProfileUseCase.
 *
 * Business rules:
 *  1. Requires name (BadRequestException via ValidationUtils)
 *  2. Conflict check by name (case-insensitive, active only)
 *  3. Fetches buildings/floors/spaces/subSpaces only when IDs provided
 *  4. Assigns users via individual save calls after profile creation
 *  5. Returns the saved access profile
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    checkConflictByFieldName: jest.fn(),
    save: jest.fn(),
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
    name: 'Test Profile',
    buildings: [],
    floors: [],
    spaces: [],
    subSpaces: [],
    ...overrides,
  };
}

function makeRepository(savedProfile = makeProfile()) {
  const repo = {
    create: jest.fn().mockReturnValue({ name: savedProfile.name }),
    metadata: { columns: [], relations: [] },
  };
  (RepositoryUtils.save as jest.Mock).mockResolvedValue(savedProfile);
  return repo;
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo), _repo: repo };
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
  savedProfile = makeProfile(),
  buildings = [],
  floors = [],
  spaces = [],
  subSpaces = [],
  users = [],
}: {
  savedProfile?: any;
  buildings?: any[];
  floors?: any[];
  spaces?: any[];
  subSpaces?: any[];
  users?: any[];
} = {}) {
  const repo = makeRepository(savedProfile);
  const repoService = makeRepositoryService(repo);
  const listBuildingsUseCase = makeListBuildingsUseCase(buildings);
  const listFloorsUseCase = makeListFloorsUseCase(floors);
  const listSpacesUseCase = makeListSpacesUseCase(spaces);
  const listSubSpacesUseCase = makeListSubSpacesUseCase(subSpaces);
  const listUsersUseCase = makeListUsersUseCase(users);

  const useCase = new CreateAccessProfileUseCase(
    repoService as any,
    mockLogger,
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
    listBuildingsUseCase,
    listFloorsUseCase,
    listSpacesUseCase,
    listSubSpacesUseCase,
    listUsersUseCase,
  };
}

// ── name validation ───────────────────────────────────────────────────────────

describe('CreateAccessProfileUseCase — name validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateRequiredFields with name', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ name: 'Profile A' } as any);
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      name: 'Profile A',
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

describe('CreateAccessProfileUseCase — conflict check', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls checkConflictByFieldName with name and active filter', async () => {
    const { useCase, repo } = makeUseCase();
    await useCase.execute({ name: 'Profile B' } as any);
    expect(RepositoryUtils.checkConflictByFieldName).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'Profile B',
        fieldName: 'name',
        caseInsensitive: true,
        onlyActive: true,
      }),
    );
  });
});

// ── entity fetching ───────────────────────────────────────────────────────────

describe('CreateAccessProfileUseCase — entity fetching', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does NOT call listBuildingsUseCase when buildingIds is empty', async () => {
    const { useCase, listBuildingsUseCase } = makeUseCase();
    await useCase.execute({ name: 'Profile', buildingIds: [] } as any);
    expect(listBuildingsUseCase.execute).not.toHaveBeenCalled();
  });

  it('calls listBuildingsUseCase with provided buildingIds', async () => {
    const buildings = [{ id: 10 }, { id: 11 }];
    const { useCase, listBuildingsUseCase } = makeUseCase({ buildings });
    await useCase.execute({ name: 'Profile', buildingIds: [10, 11] } as any);
    expect(listBuildingsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ids: [10, 11] }),
    );
  });

  it('does NOT call listFloorsUseCase when floorIds is empty', async () => {
    const { useCase, listFloorsUseCase } = makeUseCase();
    await useCase.execute({ name: 'Profile', floorIds: [] } as any);
    expect(listFloorsUseCase.execute).not.toHaveBeenCalled();
  });

  it('calls listFloorsUseCase with provided floorIds', async () => {
    const floors = [{ id: 20 }];
    const { useCase, listFloorsUseCase } = makeUseCase({ floors });
    await useCase.execute({ name: 'Profile', floorIds: [20] } as any);
    expect(listFloorsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ids: [20] }),
    );
  });

  it('calls listSpacesUseCase with provided spaceIds', async () => {
    const spaces = [{ id: 30 }];
    const { useCase, listSpacesUseCase } = makeUseCase({ spaces });
    await useCase.execute({ name: 'Profile', spaceIds: [30] } as any);
    expect(listSpacesUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ids: [30] }),
    );
  });

  it('calls listSubSpacesUseCase with provided subSpaceIds', async () => {
    const subSpaces = [{ id: 40 }];
    const { useCase, listSubSpacesUseCase } = makeUseCase({ subSpaces });
    await useCase.execute({ name: 'Profile', subSpaceIds: [40] } as any);
    expect(listSubSpacesUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ids: [40] }),
    );
  });
});

// ── user assignment ───────────────────────────────────────────────────────────

describe('CreateAccessProfileUseCase — user assignment', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does NOT call listUsersUseCase when userIds is empty', async () => {
    const { useCase, listUsersUseCase } = makeUseCase();
    await useCase.execute({ name: 'Profile', userIds: [] } as any);
    expect(listUsersUseCase.execute).not.toHaveBeenCalled();
  });

  it('saves each user with the new accessProfile when userIds provided', async () => {
    const savedProfile = makeProfile({ id: 5 });
    const users = [
      { id: 100, accessProfile: null },
      { id: 101, accessProfile: null },
    ];
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(savedProfile);
    const { useCase, listUsersUseCase, repoService } = makeUseCase({
      savedProfile,
      users,
    });
    // Second getRepository call is for users
    repoService.getRepository
      .mockResolvedValueOnce({
        create: jest.fn().mockReturnValue({ name: savedProfile.name }),
        metadata: { columns: [], relations: [] },
      })
      .mockResolvedValueOnce({
        create: jest.fn(),
        metadata: { columns: [], relations: [] },
      });

    await useCase.execute({ name: 'Profile', userIds: [100, 101] } as any);
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ids: [100, 101] }),
    );
    // save called once for profile + twice for users = 3 total
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(3);
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('CreateAccessProfileUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: savedProfile }', async () => {
    const savedProfile = makeProfile({ id: 99, name: 'My Profile' });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(savedProfile);
    const { useCase } = makeUseCase({ savedProfile });
    const result = await useCase.execute({ name: 'My Profile' } as any);
    expect(result).toEqual({ data: savedProfile });
  });
});
