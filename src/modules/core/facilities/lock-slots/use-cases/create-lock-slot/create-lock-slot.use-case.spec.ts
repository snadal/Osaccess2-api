import {
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { CreateLockSlotUseCase } from './create-lock-slot.use-case';

/**
 * Unit tests for CreateLockSlotUseCase.
 *
 * Business rules under test:
 *  1. subSpaceId is required
 *  2. SubSpace not found → NotFoundException
 *  3. SubSpace invalid (null after error) → UnprocessableEntityException
 *  4. Max 10 active lock slots per sub-space → ConflictException
 *  5. Auto-naming: "Entrance N" when name is omitted
 *  6. Name increments based on existing slots count
 *  7. Happy path: saves and returns the created lock slot
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: { save: jest.fn() },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
} as any;

function makeSubSpace(lockSlotCount = 0) {
  return {
    id: 1,
    lockSlots: Array.from({ length: lockSlotCount }, (_, i) => ({ id: i + 1 })),
  };
}

function makeGetSubSpaceUseCase(subSpace: any, shouldThrow = false) {
  if (shouldThrow) {
    return {
      execute: jest
        .fn()
        .mockRejectedValue(new NotFoundException('SubSpace not found')),
    };
  }
  return { execute: jest.fn().mockResolvedValue({ data: subSpace }) };
}

function makeRepo() {
  return {
    create: jest.fn().mockImplementation((dto: any) => ({ ...dto })),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepo()) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeUseCase(subSpace: any = makeSubSpace(), notFound = false) {
  const repo = makeRepo();
  const useCase = new CreateLockSlotUseCase(
    mockLogger,
    makeRepositoryService(repo) as any,
    makeGetSubSpaceUseCase(subSpace, notFound) as any,
  );
  return { useCase, repo };
}

const BASE_DTO = { subSpaceId: 1 } as any;

// ── input validation ──────────────────────────────────────────────────────────

describe('CreateLockSlotUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('delegates subSpaceId validation to ValidationUtils', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new Error('subSpaceId required');
    });
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      'subSpaceId required',
    );
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      subSpaceId: undefined,
    });
  });
});

// ── subSpace validation ───────────────────────────────────────────────────────

describe('CreateLockSlotUseCase — subSpace validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when subSpace does not exist', async () => {
    const { useCase } = makeUseCase(null, true);
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(NotFoundException);
  });

  it('throws UnprocessableEntityException when subSpace is null after generic error', async () => {
    const repo = makeRepo();
    const getSubSpaceUseCase = {
      execute: jest.fn().mockRejectedValue(new Error('DB error')),
    };
    const useCase = new CreateLockSlotUseCase(
      mockLogger,
      makeRepositoryService(repo) as any,
      getSubSpaceUseCase as any,
    );

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});

// ── max lock slots ────────────────────────────────────────────────────────────

describe('CreateLockSlotUseCase — max lock slots limit', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ConflictException when subSpace already has 10 lock slots', async () => {
    const { useCase } = makeUseCase(makeSubSpace(10));
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(ConflictException);
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(/10/);
  });

  it('allows creation when subSpace has exactly 9 lock slots', async () => {
    const { useCase } = makeUseCase(makeSubSpace(9));
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 99,
      name: 'Entrance 10',
    });

    await expect(useCase.execute(BASE_DTO)).resolves.toBeDefined();
  });
});

// ── auto-naming ───────────────────────────────────────────────────────────────

describe('CreateLockSlotUseCase — auto-naming', () => {
  beforeEach(() => jest.clearAllMocks());

  it('generates "Entrance 1" when no name and no existing slots', async () => {
    const { useCase } = makeUseCase(makeSubSpace(0));
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'Entrance 1',
    });

    await useCase.execute(BASE_DTO);

    const saved = (RepositoryUtils.save as jest.Mock).mock.calls[0][0].entity;
    expect(saved.name).toBe('Entrance 1');
  });

  it('generates "Entrance N+1" based on existing slot count', async () => {
    const { useCase } = makeUseCase(makeSubSpace(4));
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 5,
      name: 'Entrance 5',
    });

    await useCase.execute(BASE_DTO);

    const saved = (RepositoryUtils.save as jest.Mock).mock.calls[0][0].entity;
    expect(saved.name).toBe('Entrance 5');
  });

  it('uses provided name instead of auto-generating', async () => {
    const { useCase } = makeUseCase(makeSubSpace(2));
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 3,
      name: 'Main Door',
    });

    await useCase.execute({ ...BASE_DTO, name: 'Main Door' });

    const saved = (RepositoryUtils.save as jest.Mock).mock.calls[0][0].entity;
    expect(saved.name).toBe('Main Door');
  });
});

// ── happy path ────────────────────────────────────────────────────────────────

describe('CreateLockSlotUseCase — happy path', () => {
  beforeEach(() => jest.clearAllMocks());

  it('assigns the subSpace to the created model', async () => {
    const subSpace = makeSubSpace(1);
    const { useCase } = makeUseCase(subSpace);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 1 });

    await useCase.execute(BASE_DTO);

    const saved = (RepositoryUtils.save as jest.Mock).mock.calls[0][0].entity;
    expect(saved.subSpace).toBe(subSpace);
  });

  it('returns the saved lock slot wrapped in { data }', async () => {
    const { useCase } = makeUseCase();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 42,
      name: 'Entrance 1',
    });

    const result = await useCase.execute(BASE_DTO);

    expect(result).toHaveProperty('data');
    expect(result.data.id).toBe(42);
  });
});
