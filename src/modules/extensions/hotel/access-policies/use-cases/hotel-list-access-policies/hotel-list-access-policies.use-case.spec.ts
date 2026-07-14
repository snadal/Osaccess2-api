import { BadRequestException } from '@nestjs/common';
import { type ListAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/list-access-policy/list-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { type RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelListAccessPoliciesUseCase } from './hotel-list-access-policies.use-case';

describe('HotelListAccessPoliciesUseCase', () => {
  const listAccessPolicyUseCase = {
    execute: jest.fn(),
  } as unknown as jest.Mocked<ListAccessPolicyUseCase>;

  const requestContext = {
    tenant: { id: 1 },
  } as unknown as RequestContextService;

  const useCase = new HotelListAccessPoliciesUseCase(
    requestContext,
    listAccessPolicyUseCase,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws when tenant is missing', async () => {
    const missingTenantContext = {
      tenant: null,
    } as unknown as RequestContextService;
    const missingTenantUseCase = new HotelListAccessPoliciesUseCase(
      missingTenantContext,
      listAccessPolicyUseCase,
    );

    await expect(missingTenantUseCase.execute({})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('delegates list with hotel extension', async () => {
    const response = {
      data: [],
      meta: {
        pagination: { page: 1, limit: 10, total: 3, totalPages: 1 },
        timestamp: '2026-01-01T00:00:00.000Z',
      },
    };

    listAccessPolicyUseCase.execute.mockResolvedValue(response);

    const result = await useCase.execute({ page: 1, limit: 10 });

    expect(listAccessPolicyUseCase.execute).toHaveBeenCalledWith({
      page: 1,
      limit: 10,
      extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL],
    });
    expect(result).toBe(response);
  });

  it('adds closedReservations count including soft-deleted stays when openReservationsOnly is true', async () => {
    const openResponse = {
      data: [],
      meta: {
        pagination: { page: 1, limit: 20, total: 7, totalPages: 1 },
        timestamp: '2026-01-01T00:00:00.000Z',
      },
    };
    const allResponse = {
      data: [],
      meta: {
        pagination: { page: 1, limit: 1, total: 12, totalPages: 12 },
        timestamp: '2026-01-01T00:00:00.000Z',
      },
    };

    listAccessPolicyUseCase.execute
      .mockResolvedValueOnce(openResponse)
      .mockResolvedValueOnce(allResponse);

    const result = await useCase.execute({
      page: 1,
      limit: 20,
      openReservationsOnly: true,
      search: '101',
    });

    expect(listAccessPolicyUseCase.execute).toHaveBeenNthCalledWith(1, {
      page: 1,
      limit: 20,
      openReservationsOnly: true,
      search: '101',
      extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL],
    });
    expect(listAccessPolicyUseCase.execute).toHaveBeenNthCalledWith(2, {
      page: 1,
      limit: 1,
      search: '101',
      includeDeleted: true,
      extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL],
    });
    expect(result.meta.counts).toEqual({ closedReservations: 5 });
  });
});
