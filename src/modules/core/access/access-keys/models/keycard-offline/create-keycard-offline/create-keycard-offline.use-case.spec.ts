import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import { CreateKeycardOfflineUseCase } from './create-keycard-offline.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

const VALID_FROM = new Date('2025-03-20T00:00:00.000Z');
const VALID_TO = new Date('2025-03-22T00:00:00.000Z');

const FULL_UPSM = {
  useACR: '1',
  cHotel: null,
  hotelInfo: 'hotel',
  upkeySectors: 'sectors',
  icKey: 'ic-key',
  signature: 'sig',
  upkeyList: [{ list: [{ mac: 'AA' }, { mac: 'BB' }] }],
};

function makeLockSlot(id: number, lockId: number | null = id) {
  return {
    id,
    isActive: true,
    lockId,
    lock: lockId ? { id: lockId, externalId: String(lockId) } : null,
  };
}

function makeUseCase({
  accessCredential = {
    id: 5,
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    validFrom: VALID_FROM,
    validTo: VALID_TO,
    accessPolicy: { ownerId: 2, spaces: [{ id: 1 }], subSpaces: [] },
    spaces: [{ id: 1 }],
    subSpaces: [],
  },
  lockSlots = [makeLockSlot(99, 7), makeLockSlot(100, 8)],
  upsmResult = FULL_UPSM,
  blackListUids = [] as string[],
  blackList = [] as Array<{ uid: string; validTo: Date }>,
  getCredentialThrows = false,
  listLockSlotsThrows = false,
}: {
  accessCredential?: any;
  lockSlots?: any[];
  upsmResult?: any;
  blackListUids?: string[];
  blackList?: Array<{ uid: string; validTo: Date }>;
  getCredentialThrows?: boolean;
  listLockSlotsThrows?: boolean;
} = {}) {
  const getCardOsAccessCardUpsmParamsUseCase = {
    execute: jest.fn().mockResolvedValue(upsmResult),
  };
  const resolveKeycardOfflineBlackListUidsService = {
    resolve: jest.fn().mockResolvedValue(blackList),
  };
  const listLockSlotsUseCase = {
    execute: listLockSlotsThrows
      ? jest.fn().mockRejectedValue(new Error('list fail'))
      : jest.fn().mockResolvedValue({ data: lockSlots }),
  };

  const ensureTenantOmnilockHotelDataUseCase = {
    execute: jest.fn().mockResolvedValue(undefined),
  };

  return {
    useCase: new CreateKeycardOfflineUseCase(
      {
        execute: getCredentialThrows
          ? jest.fn().mockRejectedValue(new Error('not found'))
          : jest.fn().mockResolvedValue({ data: accessCredential }),
      } as any,
      listLockSlotsUseCase as any,
      ensureTenantOmnilockHotelDataUseCase as any,
      getCardOsAccessCardUpsmParamsUseCase as any,
      resolveKeycardOfflineBlackListUidsService as any,
      mockLogger,
    ),
    getCardOsAccessCardUpsmParamsUseCase,
    resolveKeycardOfflineBlackListUidsService,
    listLockSlotsUseCase,
  };
}

describe('CreateKeycardOfflineUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws BadRequestException when required ids are missing', async () => {
    const { useCase } = makeUseCase();

    await expect(
      useCase.execute({ accessCredentialId: 0, lockSlotId: 0 } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when access credential cannot be loaded', async () => {
    const { useCase } = makeUseCase({ getCredentialThrows: true });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws BadRequestException when credential type is not KEYCARD_OFFLINE', async () => {
    const { useCase } = makeUseCase({
      accessCredential: {
        id: 5,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
        validFrom: VALID_FROM,
        validTo: VALID_TO,
      },
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(/KEYCARD_OFFLINE/);
  });

  it('throws UnprocessableEntityException when lock slot is not in credential scope', async () => {
    const { useCase } = makeUseCase({
      lockSlots: [makeLockSlot(100, 8)],
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when lock slot is inactive', async () => {
    const { useCase } = makeUseCase({
      lockSlots: [{ ...makeLockSlot(99, 7), isActive: false }],
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('generates one UPSM payload with every lock in credential scope', async () => {
    const lockSlots = [makeLockSlot(99, 7), makeLockSlot(100, 8)];
    const { useCase, getCardOsAccessCardUpsmParamsUseCase } = makeUseCase({
      lockSlots,
    });

    const result = await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
    });

    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledWith({
      lockSlotIds: [99, 100],
      validFrom: VALID_FROM,
      validTo: VALID_TO,
      allowLockOut: true,
      skipWarning: true,
    });
    expect(result.data).toEqual(FULL_UPSM);
  });

  it('includes blackList UIDs from prior invalidated cards in the same spaces', async () => {
    const priorValidTo = new Date('2026-07-16T00:00:00.000Z');
    const {
      useCase,
      getCardOsAccessCardUpsmParamsUseCase,
      resolveKeycardOfflineBlackListUidsService,
    } = makeUseCase({
      blackList: [{ uid: '8D18DFF0', validTo: priorValidTo }],
    });

    await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
    });

    expect(
      resolveKeycardOfflineBlackListUidsService.resolve,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        spaceIds: [1],
        subSpaceIds: [],
        validFrom: VALID_FROM,
        validTo: VALID_TO,
        excludeAccessCredentialId: 5,
      }),
    );
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        blackList: [{ uid: '8D18DFF0', validTo: priorValidTo }],
      }),
    );
  });

  it('omits blackList from UPSM request when resolver returns no matches', async () => {
    const { useCase, getCardOsAccessCardUpsmParamsUseCase } = makeUseCase({
      blackList: [],
    });

    await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
    });

    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        blackList: undefined,
      }),
    );
  });
});
