import { DeleteAccessCredentialUseCase } from './delete-access-credential.use-case';

/**
 * Unit tests for DeleteAccessCredentialUseCase.
 *
 * Business rules under test:
 *  1. Input validation delegates to ValidationUtils
 *  2. Calls deleteAccessKeyUseCase for every active key
 *  3. Skips inactive keys
 *  4. Soft-deletes the credential (isActive=false, deletedAt set)
 *  5. Returns a message listing deleted key IDs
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
const mockRequestContext = { currentUser: { id: 1 } } as any;

function makeKey(id: number, isActive = true) {
  return { id, isActive };
}

function makeCredential(keys: any[] = []) {
  return { id: 10, isActive: true, keys };
}

function makeGetCredentialUseCase(credential: any) {
  return { execute: jest.fn().mockResolvedValue({ data: credential }) };
}

function makeDeleteKeyUseCase() {
  return { execute: jest.fn().mockResolvedValue({ data: { message: 'ok' } }) };
}

function makeRepositoryService() {
  const repo = { metadata: { columns: [], relations: [] } };
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeUseCase(credential = makeCredential()) {
  const deleteKeyUseCase = makeDeleteKeyUseCase();
  const useCase = new DeleteAccessCredentialUseCase(
    mockRequestContext,
    makeRepositoryService() as any,
    mockLogger,
    deleteKeyUseCase as any,
    makeGetCredentialUseCase(credential) as any,
  );
  return { useCase, deleteKeyUseCase };
}

// ── tests ─────────────────────────────────────────────────────────────────────

describe('DeleteAccessCredentialUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({});
  });

  it('delegates id validation to ValidationUtils', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new Error('id required');
    });
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow('id required');
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      id: undefined,
    });
  });

  it('calls deleteAccessKeyUseCase for each active key', async () => {
    const credential = makeCredential([makeKey(10), makeKey(11), makeKey(12)]);
    const { useCase, deleteKeyUseCase } = makeUseCase(credential);

    await useCase.execute({ id: 10 });

    expect(deleteKeyUseCase.execute).toHaveBeenCalledTimes(3);
    expect(deleteKeyUseCase.execute).toHaveBeenCalledWith({ id: 10 });
    expect(deleteKeyUseCase.execute).toHaveBeenCalledWith({ id: 11 });
    expect(deleteKeyUseCase.execute).toHaveBeenCalledWith({ id: 12 });
  });

  it('skips inactive keys', async () => {
    const credential = makeCredential([makeKey(10, true), makeKey(11, false)]);
    const { useCase, deleteKeyUseCase } = makeUseCase(credential);

    await useCase.execute({ id: 10 });

    expect(deleteKeyUseCase.execute).toHaveBeenCalledTimes(1);
    expect(deleteKeyUseCase.execute).toHaveBeenCalledWith({ id: 10 });
  });

  it('works when credential has no keys', async () => {
    const { useCase, deleteKeyUseCase } = makeUseCase(makeCredential([]));

    await useCase.execute({ id: 10 });

    expect(deleteKeyUseCase.execute).not.toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('soft-deletes the credential', async () => {
    const credential = makeCredential([makeKey(20)]);
    const { useCase } = makeUseCase(credential);

    await useCase.execute({ id: 10 });

    const savedEntity = (RepositoryUtils.save as jest.Mock).mock.calls[0][0]
      .entity;
    expect(savedEntity.isActive).toBe(false);
    expect(savedEntity.deletedAt).toBeInstanceOf(Date);
  });

  it('returns a message listing deleted key IDs', async () => {
    const credential = makeCredential([makeKey(20), makeKey(21)]);
    const { useCase } = makeUseCase(credential);

    const result = await useCase.execute({ id: 10 });

    expect(result.data.message).toMatch(/20/);
    expect(result.data.message).toMatch(/21/);
  });

  it('returns empty key list in message when no active keys', async () => {
    const { useCase } = makeUseCase(makeCredential([]));
    const result = await useCase.execute({ id: 10 });
    expect(result.data.message).toContain('10');
  });
});
