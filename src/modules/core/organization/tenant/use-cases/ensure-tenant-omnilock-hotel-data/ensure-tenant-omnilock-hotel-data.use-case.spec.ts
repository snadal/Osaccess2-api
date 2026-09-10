import {
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { EnsureTenantOmnilockHotelDataUseCase } from './ensure-tenant-omnilock-hotel-data.use-case';

const mockLogger = {
  info: jest.fn(),
} as any;

function makeUseCase(
  tenant: {
    id: number;
    omnilockHotelData?: string;
  } | null,
) {
  const requestContext = { tenant };
  const renewTenantOmnilockHotelDataUseCase = {
    execute: jest.fn().mockImplementation(async () => {
      if (tenant) {
        tenant.omnilockHotelData = JSON.stringify({ hotelNumber: 1 });
      }
      return { data: tenant };
    }),
  };

  return {
    useCase: new EnsureTenantOmnilockHotelDataUseCase(
      requestContext as any,
      renewTenantOmnilockHotelDataUseCase as any,
      mockLogger,
    ),
    renewTenantOmnilockHotelDataUseCase,
    requestContext,
  };
}

describe('EnsureTenantOmnilockHotelDataUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('does nothing when omnilockHotelData is already present', async () => {
    const { useCase, renewTenantOmnilockHotelDataUseCase } = makeUseCase({
      id: 1,
      omnilockHotelData: JSON.stringify({ hotelNumber: 1 }),
    });

    await useCase.execute();

    expect(renewTenantOmnilockHotelDataUseCase.execute).not.toHaveBeenCalled();
  });

  it('renews omnilockHotelData from Omnilock when missing on tenant', async () => {
    const tenant = { id: 1, omnilockHotelData: undefined };
    const { useCase, renewTenantOmnilockHotelDataUseCase } =
      makeUseCase(tenant);

    await useCase.execute();

    expect(renewTenantOmnilockHotelDataUseCase.execute).toHaveBeenCalledTimes(
      1,
    );
    expect(tenant.omnilockHotelData).toBeDefined();
  });

  it('throws NotFoundException when tenant is missing', async () => {
    const { useCase } = makeUseCase(null);

    await expect(useCase.execute()).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws UnprocessableEntityException when omnilockHotelData is still missing after renew', async () => {
    const tenant = { id: 1, omnilockHotelData: undefined };
    const { useCase, renewTenantOmnilockHotelDataUseCase } =
      makeUseCase(tenant);
    renewTenantOmnilockHotelDataUseCase.execute.mockResolvedValue({
      data: tenant,
    });

    await expect(useCase.execute()).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
  });
});
