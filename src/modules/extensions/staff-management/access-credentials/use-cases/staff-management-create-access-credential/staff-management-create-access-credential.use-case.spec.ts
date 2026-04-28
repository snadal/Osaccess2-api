import { BadRequestException } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';

import { StaffManagementCreateAccessCredentialUseCase } from './staff-management-create-access-credential.use-case';

function makeUseCase({
  tenant = { id: 1 },
  policyExtension = EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
} = {}) {
  const requestContext = { tenant } as any;
  const createAccessCredentialUseCase = {
    execute: jest.fn().mockResolvedValue({ data: { id: 99 } }),
  };
  const getAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: {
        id: 10,
        extension: policyExtension,
      },
    }),
  };

  const useCase = new StaffManagementCreateAccessCredentialUseCase(
    requestContext,
    createAccessCredentialUseCase as any,
    getAccessPolicyUseCase as any,
  );

  return {
    useCase,
    createAccessCredentialUseCase,
    getAccessPolicyUseCase,
  };
}

describe('StaffManagementCreateAccessCredentialUseCase', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('throws when tenant is missing in request context', async () => {
    const { useCase } = makeUseCase({ tenant: null });
    await expect(useCase.execute({ accessPolicyId: 10 } as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws when accessPolicyId is missing', async () => {
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws when policy is not staff-management', async () => {
    const { useCase } = makeUseCase({
      policyExtension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
    });

    await expect(useCase.execute({ accessPolicyId: 10 } as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('creates credential forcing staff-management extension', async () => {
    const { useCase, createAccessCredentialUseCase, getAccessPolicyUseCase } =
      makeUseCase();
    const dto = {
      accessPolicyId: 10,
      type: 'MOBILE_ACCESS_KEY',
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
    } as any;

    await useCase.execute(dto);

    expect(getAccessPolicyUseCase.execute).toHaveBeenCalledWith({ id: 10 });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        accessPolicyId: 10,
        extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
      }),
    );
  });
});

