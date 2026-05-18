import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { StaffUpdateAccessPolicyUseCase } from './staff-update-access-policy.use-case';

const mockRequestContext = {
  tenant: { id: 'tenant-1' },
};

function makePolicy(overrides: Partial<any> = {}) {
  return {
    id: 194,
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
    ownerId: 2,
    ...overrides,
  };
}

function makeUseCase(
  getAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: makePolicy() }),
  },
  updateAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: makePolicy() }),
  },
) {
  return new StaffUpdateAccessPolicyUseCase(
    mockRequestContext as any,
    getAccessPolicyUseCase as any,
    updateAccessPolicyUseCase as any,
  );
}

describe('StaffUpdateAccessPolicyUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when tenant is missing', async () => {
    const useCase = new StaffUpdateAccessPolicyUseCase(
      { tenant: null } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
    );

    await expect(
      useCase.execute({
        id: 1,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when id is missing', async () => {
    const useCase = makeUseCase();
    await expect(
      useCase.execute({
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws UnprocessableEntityException when policy is not STAFF extension', async () => {
    const getAccessPolicyUseCase = {
      execute: jest.fn().mockResolvedValue({
        data: makePolicy({
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        }),
      }),
    };
    const useCase = makeUseCase(getAccessPolicyUseCase);

    await expect(
      useCase.execute({
        id: 194,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('forwards type and spaceIds to UpdateAccessPolicyUseCase', async () => {
    const updateAccessPolicyUseCase = {
      execute: jest.fn().mockResolvedValue({ data: makePolicy() }),
    };
    const useCase = makeUseCase(undefined, updateAccessPolicyUseCase);

    await useCase.execute({
      id: 194,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      buildingIds: [],
      floorIds: [],
      spaceIds: [1, 3, 5],
    });

    expect(updateAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 194,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
        spaceIds: [1, 3, 5],
      }),
    );
  });

  it('forwards ACCESS_PROFILE_BASED type changes', async () => {
    const updateAccessPolicyUseCase = {
      execute: jest.fn().mockResolvedValue({
        data: makePolicy({
          type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
        }),
      }),
    };
    const useCase = makeUseCase(undefined, updateAccessPolicyUseCase);

    await useCase.execute({
      id: 194,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
    });

    expect(updateAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
      }),
    );
  });
});
