import { NotFoundException } from '@nestjs/common';

import { DeleteBuildingUseCase } from './delete-building.use-case';

/**
 * Unit tests for DeleteBuildingUseCase.
 *
 * Business rules:
 *  1. `id` is required (ValidationUtils)
 *  2. Not-found → NotFoundException
 *  3. No floors → soft-deletes only the building
 *  4. With floors → cascades deleteFloorUseCase per floor before soft-deleting building
 *  5. Floor cascade NotFoundException is swallowed (already deleted is fine)
 *  6. Floor cascade other error is re-thrown
 */

// ---- mock RepositoryUtils / ValidationUtils ----

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn(),
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// ---- helpers ----

function makeBuilding(id: number, floors: Array<{ id: number }> = []) {
  return {
    id,
    isActive: true,
    floors,
    deletedAt: undefined as Date | undefined,
  };
}

function makeRepository(building: any | null) {
  return {
    findOne: jest.fn().mockResolvedValue(building),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo: any) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeDeleteFloorUseCase(shouldFail = false, failWith?: Error) {
  return {
    execute: shouldFail
      ? jest
          .fn()
          .mockRejectedValue(failWith ?? new Error('Floor delete failed'))
      : jest.fn().mockResolvedValue({ data: { message: 'Floor deleted' } }),
  };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

function makeUseCase(
  building: any | null,
  deleteFloorUseCase: any = makeDeleteFloorUseCase(),
) {
  return new DeleteBuildingUseCase(
    makeRepositoryService(makeRepository(building)) as any,
    deleteFloorUseCase,
    mockLogger,
  );
}

// ---- tests ----

describe('DeleteBuildingUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(undefined);
  });

  it('delegates id validation to ValidationUtils', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new Error('id is required');
    });

    const useCase = makeUseCase(null);
    await expect(useCase.execute({} as any)).rejects.toThrow('id is required');
  });

  it('throws NotFoundException when building does not exist', async () => {
    const useCase = makeUseCase(null);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      /Building with id 99 not found/,
    );
  });

  it('soft-deletes building without calling deleteFloorUseCase when no floors', async () => {
    const building = makeBuilding(1);
    const deleteFloor = makeDeleteFloorUseCase();
    const useCase = makeUseCase(building, deleteFloor);

    const result = await useCase.execute({ id: 1 });

    expect(result).toEqual({
      data: { message: 'Building deleted successfully' },
    });
    expect(deleteFloor.execute).not.toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
    expect(building.isActive).toBe(false);
    expect(building.deletedAt).toBeInstanceOf(Date);
  });

  it('cascades floor deletion before soft-deleting building', async () => {
    const building = makeBuilding(1, [{ id: 10 }, { id: 11 }]);
    const deleteFloor = makeDeleteFloorUseCase();
    const useCase = makeUseCase(building, deleteFloor);

    await useCase.execute({ id: 1 });

    expect(deleteFloor.execute).toHaveBeenCalledTimes(2);
    expect(deleteFloor.execute).toHaveBeenCalledWith({ id: 10 });
    expect(deleteFloor.execute).toHaveBeenCalledWith({ id: 11 });
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('swallows NotFoundException from floor cascade (already deleted)', async () => {
    const building = makeBuilding(1, [{ id: 10 }]);
    const deleteFloor = makeDeleteFloorUseCase(
      true,
      new NotFoundException('Floor not found'),
    );
    const useCase = makeUseCase(building, deleteFloor);

    // Should not throw
    await expect(useCase.execute({ id: 1 })).resolves.toEqual({
      data: { message: 'Building deleted successfully' },
    });
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('re-throws unexpected floor cascade errors', async () => {
    const building = makeBuilding(1, [{ id: 10 }]);
    const deleteFloor = makeDeleteFloorUseCase(true, new Error('DB timeout'));
    const useCase = makeUseCase(building, deleteFloor);

    await expect(useCase.execute({ id: 1 })).rejects.toThrow('DB timeout');
    // Building should NOT be saved when cascade fails
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });
});
