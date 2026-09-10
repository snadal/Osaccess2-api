import { UnprocessableEntityException } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import { buildHotelCheckInPrepareInputHash } from '../hotel-check-in-prepare.util';
import { CommitHotelCheckInUseCase } from './commit-hotel-check-in.use-case';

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
}: {
  hotelFastKeycardRecording?: boolean;
} = {}) {
  const getSettingsUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { hotelFastKeycardRecording },
    }),
  };
  const listSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: [{ id: 10 }] }),
  };
  const listSubSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: [] }),
  };
  const listLockSlotsUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: [{ id: 1, lockId: 99, lock: { id: 99 } }],
    }),
  };
  const generateHotelCheckInUseCase = {
    execute: jest.fn().mockResolvedValue({
      guestUser: { id: 2 },
      guestAccessPolicy: { id: 100 },
      accessCredentials: [{ id: 300 }],
    }),
  };

  const useCase = new CommitHotelCheckInUseCase(
    { debug: jest.fn(), warn: jest.fn() } as any,
    getSettingsUseCase as any,
    listSpacesUseCase as any,
    listSubSpacesUseCase as any,
    listLockSlotsUseCase as any,
    generateHotelCheckInUseCase as any,
  );

  return { useCase, generateHotelCheckInUseCase };
}

describe('CommitHotelCheckInUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  const matchingHash = buildHotelCheckInPrepareInputHash({
    spaceIds: [10],
    subSpaceIds: [],
    validFrom,
    validTo,
    keycardUid: 'AABBCCDD',
    lockSlotIds: [1],
    upsm: UPSM,
  });

  const baseDto = {
    userCreatorId: 1,
    validFrom,
    validTo,
    spaceIds: [10],
    keycardUid: 'AABBCCDD',
    accessCredentialTypes: [
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    ],
    email: undefined as unknown as string,
    phoneNumber: undefined as unknown as string,
    inputHash: matchingHash,
    upsm: UPSM,
    cardEncoded: true,
  };

  it('returns 422 when hotelFastKeycardRecording is disabled', async () => {
    const { useCase, generateHotelCheckInUseCase } = makeUseCase({
      hotelFastKeycardRecording: false,
    });

    await expect(useCase.execute(baseDto)).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
    expect(generateHotelCheckInUseCase.execute).not.toHaveBeenCalled();
  });

  it('commits with precomputedUpsm and recordedCardUid without regenerating UPSM', async () => {
    const { useCase, generateHotelCheckInUseCase } = makeUseCase();

    await useCase.execute(baseDto);

    expect(generateHotelCheckInUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        precomputedUpsm: JSON.stringify(UPSM),
        recordedCardUid: 'AABBCCDD',
        skipBlacklistAssert: true,
      }),
    );
  });

  it('forwards acceptStartedAt to generate', async () => {
    const { useCase, generateHotelCheckInUseCase } = makeUseCase();
    const acceptStartedAt = 1_800_000_000_000;

    await useCase.execute({ ...baseDto, acceptStartedAt });

    expect(generateHotelCheckInUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ acceptStartedAt }),
    );
  });

  it('throws PREPARE_INPUT_MISMATCH when inputHash does not match', async () => {
    const { useCase, generateHotelCheckInUseCase } = makeUseCase();

    await expect(
      useCase.execute({ ...baseDto, inputHash: 'deadbeef' }),
    ).rejects.toMatchObject({
      response: {
        extensions: { code: 'PREPARE_INPUT_MISMATCH' },
      },
    });
    expect(generateHotelCheckInUseCase.execute).not.toHaveBeenCalled();
  });
});
