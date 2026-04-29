import { DeleteSpaceGroupUseCase } from './delete-space-group.use-case';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    getEntityByFieldName: jest.fn(),
    save: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
}));

import { RepositoryUtils } from 'src/shared/common/utils';

function makeRepository() {
  return {
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo: any) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

describe('DeleteSpaceGroupUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(undefined);
  });

  it('soft-deletes active group', async () => {
    const existing = { id: 1, isActive: true, deletedAt: null };
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(
      existing,
    );

    const useCase = new DeleteSpaceGroupUseCase(
      makeRepositoryService(makeRepository()) as any,
      mockLogger,
    );

    const result = await useCase.execute({ id: 1 } as any);

    expect(result).toEqual({
      data: { message: 'Space group deleted successfully' },
    });
    expect(existing.isActive).toBe(false);
    expect(existing.deletedAt).toBeInstanceOf(Date);
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('does not save when group is already inactive', async () => {
    const existing = { id: 1, isActive: false, deletedAt: new Date() };
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(
      existing,
    );

    const useCase = new DeleteSpaceGroupUseCase(
      makeRepositoryService(makeRepository()) as any,
      mockLogger,
    );

    await useCase.execute({ id: 1 } as any);

    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });
});
