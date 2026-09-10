import { UnprocessableEntityException } from '@nestjs/common';
import { KEYCARD_UID_BLACKLISTED_ERROR_CODE } from 'src/modules/core/access/access-keys/shared/keycard-offline-blacklist-error.util';
import { CONFLICTING_RESERVATIONS_ERROR_CODE } from 'src/modules/core/access/access-policies/shared/access-policy-reservation-conflict.util';

import { PrepareHotelCheckInUseCase } from './prepare-hotel-check-in.use-case';

jest.mock(
  'src/modules/core/access/access-policies/shared/access-policy-reservation-conflict.util',
  () => {
    const actual = jest.requireActual(
      'src/modules/core/access/access-policies/shared/access-policy-reservation-conflict.util',
    );
    return {
      ...actual,
      findConflictingReservedAccessPolicies: jest.fn(),
    };
  },
);

import { findConflictingReservedAccessPolicies } from 'src/modules/core/access/access-policies/shared/access-policy-reservation-conflict.util';

const findConflicts = findConflictingReservedAccessPolicies as jest.Mock;

const UPSM = {
  useACR: '1',
  cHotel: null,
  hotelInfo: 'hotel',
  upkeySectors: 'sectors',
  icKey: 'ic-key',
  signature: 'sig',
  upkeyList: [{ list: [{ mac: 'AA' }] }],
};

const validFrom = new Date('2026-09-05T14:00:00.000Z');
const validTo = new Date('2026-09-06T12:00:00.000Z');

function makeUseCase({
  hotelFastKeycardRecording = true,
  spaces = [{ id: 10 }],
  lockSlots = [{ id: 1, lockId: 99, lock: { id: 99 } }],
  conflicts = [],
  upsm = UPSM,
  assertBlacklist = jest.fn().mockResolvedValue([]),
}: {
  hotelFastKeycardRecording?: boolean;
  spaces?: { id: number }[];
  lockSlots?: { id: number; lockId?: number; lock?: unknown }[];
  conflicts?: { id: number }[];
  upsm?: unknown;
  assertBlacklist?: jest.Mock;
} = {}) {
  const repositoryService = {
    getRepository: jest.fn().mockResolvedValue({}),
  };
  const listSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: spaces }),
  };
  const listSubSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: [] }),
  };
  const getSettingsUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { hotelFastKeycardRecording },
    }),
  };
  const hotelKeycardOfflinePrepareService = {
    execute: jest.fn().mockImplementation(async params => {
      if (!params.keycardUid?.trim()) {
        return {
          precheckinId: null,
          inputHash: 'hash-awaiting',
          status: 'awaiting_uid',
          upsm: null,
          lockSlotIds: lockSlots.map(slot => slot.id),
          conflicts: null,
        };
      }
      await assertBlacklist();
      return {
        precheckinId: null,
        inputHash: 'hash-ready',
        status: 'ready',
        upsm,
        lockSlotIds: lockSlots.map(slot => slot.id),
        conflicts: null,
      };
    }),
  };

  findConflicts.mockResolvedValue(conflicts);

  const useCase = new PrepareHotelCheckInUseCase(
    repositoryService as any,
    listSpacesUseCase as any,
    listSubSpacesUseCase as any,
    getSettingsUseCase as any,
    hotelKeycardOfflinePrepareService as any,
  );

  return {
    useCase,
    hotelKeycardOfflinePrepareService,
    assertBlacklist,
  };
}

describe('PrepareHotelCheckInUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 422 when hotelFastKeycardRecording is disabled', async () => {
    const { useCase, hotelKeycardOfflinePrepareService } = makeUseCase({
      hotelFastKeycardRecording: false,
    });

    await expect(
      useCase.execute({
        validFrom,
        validTo,
        spaceIds: [10],
      }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(hotelKeycardOfflinePrepareService.execute).not.toHaveBeenCalled();
  });

  it('returns awaiting_uid when keycardUid is missing', async () => {
    const { useCase } = makeUseCase();

    await expect(
      useCase.execute({
        validFrom,
        validTo,
        spaceIds: [10],
      }),
    ).resolves.toMatchObject({
      status: 'awaiting_uid',
      upsm: null,
      precheckinId: null,
    });
  });

  it('returns ready UPSM when keycardUid is provided', async () => {
    const { useCase, hotelKeycardOfflinePrepareService } = makeUseCase();

    await expect(
      useCase.execute({
        validFrom,
        validTo,
        spaceIds: [10],
        keycardUid: 'AABBCCDD',
      }),
    ).resolves.toMatchObject({
      status: 'ready',
      upsm: UPSM,
      inputHash: 'hash-ready',
    });
    expect(hotelKeycardOfflinePrepareService.execute).toHaveBeenCalledWith(
      expect.objectContaining({ keycardUid: 'AABBCCDD' }),
    );
  });

  it('throws CONFLICTING_RESERVATIONS when overlapping stays exist', async () => {
    const { useCase } = makeUseCase({
      conflicts: [{ id: 55 }],
    });

    await expect(
      useCase.execute({
        validFrom,
        validTo,
        spaceIds: [10],
      }),
    ).rejects.toMatchObject({
      response: {
        extensions: { code: CONFLICTING_RESERVATIONS_ERROR_CODE },
      },
    });
  });

  it('propagates KEYCARD_UID_BLACKLISTED from prepare', async () => {
    const { useCase } = makeUseCase({
      assertBlacklist: jest.fn().mockRejectedValue(
        new UnprocessableEntityException({
          message: 'blocked',
          extensions: { code: KEYCARD_UID_BLACKLISTED_ERROR_CODE },
        }),
      ),
    });

    await expect(
      useCase.execute({
        validFrom,
        validTo,
        spaceIds: [10],
        keycardUid: 'AABBCCDD',
      }),
    ).rejects.toMatchObject({
      response: {
        extensions: { code: KEYCARD_UID_BLACKLISTED_ERROR_CODE },
      },
    });
  });
});
