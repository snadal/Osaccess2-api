import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ACCESS_POLICY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { UpkeyGetHotelGuestReservationUseCase } from './upkey-get-hotel-guest-reservation.use-case';

describe('UpkeyGetHotelGuestReservationUseCase', () => {
  const getAccessPolicyUseCase = { execute: jest.fn() };
  const getUserUseCase = { execute: jest.fn() };
  const assembleUserActiveMobileKeysService = { assemble: jest.fn() };

  const useCase = new UpkeyGetHotelGuestReservationUseCase(
    getAccessPolicyUseCase as any,
    getUserUseCase as any,
    assembleUserActiveMobileKeysService as any,
  );

  const guestUser = {
    id: 8,
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    name: 'Guest',
  };
  const mobileCredential = {
    id: 12,
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    isActive: true,
  };
  const hotelPolicy = {
    id: 30,
    ownerId: 8,
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    isReserved: true,
    accessCredentials: [mobileCredential],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    getAccessPolicyUseCase.execute.mockResolvedValue({ data: hotelPolicy });
    getUserUseCase.execute.mockResolvedValue({ data: guestUser });
    assembleUserActiveMobileKeysService.assemble.mockResolvedValue({
      user: guestUser,
      keys: [{ id: 40 }],
    });
  });

  it('throws BadRequestException when code is empty', async () => {
    await expect(useCase.execute({ code: '   ' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(getAccessPolicyUseCase.execute).not.toHaveBeenCalled();
  });

  it('maps missing policy to Reservation not found', async () => {
    getAccessPolicyUseCase.execute.mockRejectedValue(
      new NotFoundException('AccessPolicy with code missing'),
    );

    await expect(useCase.execute({ code: 'AB3X9K' })).rejects.toThrow(
      'Reservation not found.',
    );
  });

  it('maps non-hotel policy to Reservation not found', async () => {
    getAccessPolicyUseCase.execute.mockResolvedValue({
      data: {
        ...hotelPolicy,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        isReserved: false,
      },
    });

    await expect(useCase.execute({ code: 'AB3X9K' })).rejects.toThrow(
      'Reservation not found.',
    );
  });

  it('returns the reservation owner with assembled mobile keys', async () => {
    const result = await useCase.execute({ code: ' ab3x9k ' });

    expect(getAccessPolicyUseCase.execute).toHaveBeenCalledWith({
      code: 'AB3X9K',
      includeDeleted: false,
      includeRelations: [ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS],
    });
    expect(getUserUseCase.execute).toHaveBeenCalledWith({ id: 8 });
    expect(assembleUserActiveMobileKeysService.assemble).toHaveBeenCalledWith({
      user: guestUser,
      credentials: [mobileCredential],
    });
    expect(result).toEqual({
      data: { user: guestUser, keys: [{ id: 40 }] },
    });
  });
});
