import { NotFoundException } from '@nestjs/common';

import { RemoveSpacesFromSpaceGroupUseCase } from './remove-spaces-from-space-group.use-case';

jest.mock('src/shared/common/utils', () => ({
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
}));

function makeRelationBuilder() {
  return {
    relation: jest.fn().mockReturnThis(),
    of: jest.fn().mockReturnThis(),
    remove: jest.fn().mockResolvedValue(undefined),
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

function makeRepositoryService(spaceGroupRepo: any) {
  return {
    getRepository: jest.fn().mockResolvedValue(spaceGroupRepo),
  };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

describe('RemoveSpacesFromSpaceGroupUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws NotFoundException when group does not exist', async () => {
    const spaceGroupRepo = makeSpaceGroupRepository({
      existingGroup: null,
      updatedGroup: null,
    });
    const useCase = new RemoveSpacesFromSpaceGroupUseCase(
      makeRepositoryService(spaceGroupRepo) as any,
      mockLogger,
    );

    await expect(
      useCase.execute({ id: 1, spaceIds: [10] } as any),
    ).rejects.toThrow(NotFoundException);
  });

  it('removes spaces relation and returns updated group', async () => {
    const updated = { id: 1, spaces: [] };
    const spaceGroupRepo = makeSpaceGroupRepository({
      existingGroup: { id: 1, isActive: true },
      updatedGroup: updated,
    });
    const useCase = new RemoveSpacesFromSpaceGroupUseCase(
      makeRepositoryService(spaceGroupRepo) as any,
      mockLogger,
    );

    const result = await useCase.execute({ id: 1, spaceIds: [10, 11] } as any);

    expect(result).toEqual({ data: updated });
    expect(spaceGroupRepo.__relationBuilder.remove).toHaveBeenCalledWith([
      10, 11,
    ]);
  });
});
