import {
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ACCESS_POLICY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { UpkeyGetStaffUserMeUseCase } from './upkey-get-staff-user-me.use-case';

describe('UpkeyGetStaffUserMeUseCase', () => {
  const getUserUseCase = { execute: jest.fn() };
  const listAccessPolicyUseCase = { execute: jest.fn() };
  const assembleUserActiveMobileKeysService = { assemble: jest.fn() };

  const useCase = new UpkeyGetStaffUserMeUseCase(
    getUserUseCase as any,
    listAccessPolicyUseCase as any,
    assembleUserActiveMobileKeysService as any,
  );

  const staffUser = {
    id: 4,
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    name: 'Staff',
  };
  const mobileCredential = {
    id: 9,
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    isActive: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    getUserUseCase.execute.mockResolvedValue({ data: staffUser });
    listAccessPolicyUseCase.execute.mockResolvedValue({
      data: [{ id: 1, accessCredentials: [mobileCredential] }],
    });
    assembleUserActiveMobileKeysService.assemble.mockResolvedValue({
      user: staffUser,
      keys: [{ id: 20 }],
    });
  });

  it('throws UnauthorizedException when userId is missing', async () => {
    await expect(
      useCase.execute({ userId: undefined as any }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(getUserUseCase.execute).not.toHaveBeenCalled();
  });

  it('throws UnprocessableEntityException when user is not staff', async () => {
    getUserUseCase.execute.mockResolvedValue({
      data: {
        ...staffUser,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      },
    });

    await expect(useCase.execute({ userId: 4 })).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
  });

  it('returns the authenticated staff user with assembled active mobile keys', async () => {
    const result = await useCase.execute({ userId: 4 });

    expect(getUserUseCase.execute).toHaveBeenCalledWith({ id: 4 });
    expect(listAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerIds: [4],
        extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF],
        include: [ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS],
      }),
    );
    expect(assembleUserActiveMobileKeysService.assemble).toHaveBeenCalledWith({
      user: staffUser,
      credentials: [mobileCredential],
    });
    expect(result).toEqual({
      data: { user: staffUser, keys: [{ id: 20 }] },
    });
  });
});
