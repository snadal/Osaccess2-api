jest.mock('src/lib/omnitec/cryptography/omnitec-encryptor.lib', () => ({
  OmnitecEncryptor: {
    encrypt: jest.fn((source: string) => `enc(${source})`),
  },
}));

jest.mock('src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib', () => ({
  ScienerTTLockHotel: {
    newInstanceByHotelData: jest.fn(),
    getHotelInfoFromHotelData: jest.fn(() => 'HOTELINFO'),
    getIcKeyFromHotelData: jest.fn(() => 'ICKEY'),
  },
}));

import { UnprocessableEntityException } from '@nestjs/common';

import { EdgeOfflineSyncUseCase } from './edge-offline-sync.use-case';

function queryBuilder(tenant: Record<string, unknown> | null) {
  return {
    andWhere: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(tenant),
  };
}

function buildUseCase(options?: {
  tenant?: Record<string, unknown> | null;
  sectors?: string | null;
  slots?: unknown[];
}) {
  const tenant = options?.tenant ?? {
    id: 1,
    name: 'Hotel',
    timeZone: 'Europe/Madrid',
    omnilockHotelData: '{"hotelNumber":1}',
  };
  const getRepository = jest.fn(async (entity: { name?: string }) => {
    if (entity.name === 'Tenant') {
      return { createQueryBuilder: () => queryBuilder(tenant) };
    }
    return { find: jest.fn().mockResolvedValue(options?.slots ?? []) };
  });

  return new EdgeOfflineSyncUseCase(
    { getRepository } as never,
    {
      execute: jest.fn().mockResolvedValue({
        data: { cardEncoderSectors: options?.sectors ?? 'SECTORS' },
      }),
    } as never,
    { warn: jest.fn() } as never,
  );
}

const operationalSlot = {
  id: 1,
  isActive: true,
  deletedAt: null,
  lock: {
    externalId: 'ext-1',
    macAddress: 'AA:BB:CC:DD:01:01',
    timezoneOffset: 7_200_000,
  },
  subSpace: {
    isActive: true,
    space: {
      id: 10,
      type: 'ROOM',
      code: 101,
      name: 'Room 101',
      description: 'Door',
      isPrivate: false,
      floor: { floorNo: 1, building: { buildNo: 1 } },
      spaceGroups: [],
    },
  },
};

describe('EdgeOfflineSyncUseCase', () => {
  it('returns a root payload with a signed lock for an open checkout date', async () => {
    const useCase = buildUseCase({ slots: [operationalSlot] });

    const payload = await useCase.execute({ dates: ['2030-06-15'] });

    expect(payload.hotelBase.hotelInfo).toBe('HOTELINFO');
    expect(payload.accessByDate['2030-06-15'].locks).toHaveLength(1);
    expect(payload.accessByDate['2030-06-15'].locks[0].passcode).toBeNull();
    expect(payload.tenant.timezoneRawOffset).toBe(7_200_000);
    expect(payload.spaces[0].code).toBe('101');
  });

  it('rejects a hotel without encoder sectors', async () => {
    const useCase = buildUseCase({ sectors: '  ', slots: [operationalSlot] });

    await expect(
      useCase.execute({ dates: ['2030-06-15'] }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it('rejects a hotel with no operational locks', async () => {
    const useCase = buildUseCase({ slots: [] });

    await expect(
      useCase.execute({ dates: ['2030-06-15'] }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });
});
