import { UnprocessableEntityException } from '@nestjs/common';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { PrepareHotelAccessCredentialUseCase } from './prepare-hotel-access-credential.use-case';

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
  const getAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: {
        id: 100,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        spaceIds: [10],
        subSpaceIds: [],
        validFrom,
        validTo,
      },
    }),
  };
  const hotelKeycardOfflinePrepareService = {
    execute: jest.fn().mockResolvedValue({
      precheckinId: null,
      inputHash: 'hash-ready',
      status: 'ready',
      upsm: { useACR: '1' },
      lockSlotIds: [1],
      conflicts: null,
    }),
  };

  const useCase = new PrepareHotelAccessCredentialUseCase(
    getSettingsUseCase as any,
    getAccessPolicyUseCase as any,
    hotelKeycardOfflinePrepareService as any,
  );

  return { useCase, hotelKeycardOfflinePrepareService, getAccessPolicyUseCase };
}

describe('PrepareHotelAccessCredentialUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 422 when hotelFastKeycardRecording is disabled', async () => {
    const { useCase } = makeUseCase({ hotelFastKeycardRecording: false });

    await expect(
      useCase.execute({ accessPolicyId: 100, keycardUid: 'AABBCCDD' }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it('prepares UPSM from the reservation policy spaces and dates', async () => {
    const { useCase, hotelKeycardOfflinePrepareService } = makeUseCase();

    await expect(
      useCase.execute({ accessPolicyId: 100, keycardUid: 'AABBCCDD' }),
    ).resolves.toMatchObject({ status: 'ready' });

    expect(hotelKeycardOfflinePrepareService.execute).toHaveBeenCalledWith({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom,
      validTo,
      keycardUid: 'AABBCCDD',
    });
  });
});
