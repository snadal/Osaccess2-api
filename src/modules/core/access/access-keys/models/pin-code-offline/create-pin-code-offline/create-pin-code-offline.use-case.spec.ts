import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { CreatePinCodeOfflineUseCase } from './create-pin-code-offline.use-case';

jest.mock(
  'src/lib/sciener/tt-lock/scienet-tt-lock-offline-passcode.lib',
  () => ({
    ...jest.requireActual(
      'src/lib/sciener/tt-lock/scienet-tt-lock-offline-passcode.lib',
    ),
    generateScienerTTLockOfflinePasscode: jest.fn().mockReturnValue('3133859'),
  }),
);

import {
  generateScienerTTLockOfflinePasscode,
  ScienerTTLockOfflinePasscodeType,
} from 'src/lib/sciener/tt-lock/scienet-tt-lock-offline-passcode.lib';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

const VALID_FROM = new Date('2025-03-20T00:00:00.000Z');
const VALID_TO = new Date('2025-03-22T00:00:00.000Z');

function makeGetAccessCredentialUseCase(accessCredential: any) {
  return {
    execute: jest.fn().mockResolvedValue({ data: accessCredential }),
  };
}

function makeGetLockSlotUseCase(lockSlot: any) {
  return {
    execute: jest.fn().mockResolvedValue({ data: lockSlot }),
  };
}

function makeRepositoryService(lock: any) {
  const queryBuilder = {
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(lock),
  };

  return {
    getRepository: jest.fn().mockResolvedValue({
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    }),
  };
}

function makeUseCase({
  accessCredential = {
    id: 5,
    validFrom: VALID_FROM,
    validTo: VALID_TO,
  },
  lockSlot = {
    id: 99,
    isActive: true,
    lockId: 7,
    lock: { id: 7 },
  },
  lock = { id: 7, data: 'base64-lock-data' },
  getAccessCredentialThrows = false,
}: {
  accessCredential?: any;
  lockSlot?: any;
  lock?: any;
  getAccessCredentialThrows?: boolean;
} = {}) {
  const getAccessCredentialUseCase = {
    execute: getAccessCredentialThrows
      ? jest.fn().mockRejectedValue(new Error('not found'))
      : jest.fn().mockResolvedValue({ data: accessCredential }),
  };

  return new CreatePinCodeOfflineUseCase(
    getAccessCredentialUseCase as any,
    makeGetLockSlotUseCase(lockSlot) as any,
    makeRepositoryService(lock) as any,
    mockLogger,
  );
}

describe('CreatePinCodeOfflineUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (generateScienerTTLockOfflinePasscode as jest.Mock).mockReturnValue(
      '3133859',
    );
  });

  it('throws BadRequestException when required ids are missing', async () => {
    const useCase = makeUseCase();

    await expect(
      useCase.execute({ accessCredentialId: 0, lockSlotId: 0 } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when access credential cannot be loaded', async () => {
    const useCase = makeUseCase({ getAccessCredentialThrows: true });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws UnprocessableEntityException when lock slot is invalid', async () => {
    const useCase = makeUseCase({
      lockSlot: { id: 99, isActive: false, lockId: null, lock: null },
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when lock data is missing', async () => {
    const useCase = makeUseCase({ lock: { id: 7, data: '   ' } });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(/Lock data not valid/);
  });

  it('throws BadRequestException when validFrom/validTo are missing', async () => {
    const useCase = makeUseCase({
      accessCredential: { id: 5, validFrom: null, validTo: null },
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('generates and returns an offline PIN code', async () => {
    const useCase = makeUseCase();

    const result = await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
    });

    expect(generateScienerTTLockOfflinePasscode).toHaveBeenCalledWith(
      'base64-lock-data',
      ScienerTTLockOfflinePasscodeType.PERIOD,
      VALID_FROM.getTime(),
      VALID_TO.getTime(),
      false,
    );
    expect(result.data.pinCode).toBe('3133859');
  });
});
