import { BadRequestException, NotFoundException } from '@nestjs/common';

import { AddSpacesToSpaceGroupUseCase } from './add-spaces-to-space-group.use-case';

jest.mock('src/shared/common/utils', () => ({
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
}));

import { ValidationUtils } from 'src/shared/common/utils';

function makeRelationBuilder() {
  return {
    relation: jest.fn().mockReturnThis(),
    of: jest.fn().mockReturnThis(),
    add: jest.fn().mockResolvedValue(undefined),
  };
}

function makeSpaceGroupRepository({
  existingGroup,
  updatedGroup,
}: {
  existingGroup: any;
  updatedGroup: any;
}) {
  const relationBuilder = makeRelationBuilder();
  return {
    findOne: jest
      .fn()
      .mockResolvedValueOnce(existingGroup)
      .mockResolvedValueOnce(updatedGroup),
    createQueryBuilder: jest.fn().mockReturnValue(relationBuilder),
    metadata: { columns: [], relations: [] },
    __relationBuilder: relationBuilder,
  };
}

function makeSpaceRepository(existingSpaceIds: number[]) {
  return {
    find: jest
      .fn()
      .mockResolvedValue(existingSpaceIds.map(id => ({ id, isActive: true }))),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(spaceGroupRepo: any, spaceRepo: any) {
  return {
    getRepository: jest
      .fn()
      .mockResolvedValueOnce(spaceGroupRepo)
      .mockResolvedValueOnce(spaceRepo),
  };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

describe('AddSpacesToSpaceGroupUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws NotFoundException when group does not exist', async () => {
    const spaceGroupRepo = makeSpaceGroupRepository({
      existingGroup: null,
      updatedGroup: null,
    });
    const spaceRepo = makeSpaceRepository([]);
    const useCase = new AddSpacesToSpaceGroupUseCase(
      makeRepositoryService(spaceGroupRepo, spaceRepo) as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 1, spaceIds: [10] } as any)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws BadRequestException when some spaces do not exist', async () => {
    const spaceGroupRepo = makeSpaceGroupRepository({
      existingGroup: { id: 1, isActive: true },
      updatedGroup: null,
    });
    const spaceRepo = makeSpaceRepository([10]); // missing 11
    const useCase = new AddSpacesToSpaceGroupUseCase(
      makeRepositoryService(spaceGroupRepo, spaceRepo) as any,
      mockLogger,
    );

    await expect(
      useCase.execute({ id: 1, spaceIds: [10, 11] } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('adds spaces relation and returns updated group', async () => {
    const updated = { id: 1, spaces: [{ id: 10 }, { id: 11 }] };
    const spaceGroupRepo = makeSpaceGroupRepository({
      existingGroup: { id: 1, isActive: true },
      updatedGroup: updated,
    });
    const spaceRepo = makeSpaceRepository([10, 11]);
    const useCase = new AddSpacesToSpaceGroupUseCase(
      makeRepositoryService(spaceGroupRepo, spaceRepo) as any,
      mockLogger,
    );

    const result = await useCase.execute({ id: 1, spaceIds: [10, 11] } as any);

    expect(result).toEqual({ data: updated });
    expect(spaceGroupRepo.__relationBuilder.add).toHaveBeenCalledWith([10, 11]);
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalled();
  });
});
