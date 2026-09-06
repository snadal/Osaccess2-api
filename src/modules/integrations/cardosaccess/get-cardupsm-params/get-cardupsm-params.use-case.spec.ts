/**
 * Unit tests for GetCardOsAccessCardUpsmParamsUseCase — blackList wiring.
 */

jest.mock('src/lib/cardosaccess/generate-card-upsm-params.lib', () => ({
  ...jest.requireActual('src/lib/cardosaccess/generate-card-upsm-params.lib'),
  generateCardUpsmParams: jest.fn(),
}));

jest.mock(
  'src/modules/core/organization/settings/shared/get-active-settings.util',
  () => ({
    getActiveSettings: jest.fn(),
  }),
);

import {
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  CardUpsmParamsError,
  generateCardUpsmParams,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';

import { GetCardOsAccessCardUpsmParamsUseCase } from './get-cardupsm-params.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

const VALID_FROM = new Date('2026-07-15T00:00:00.000Z');
const VALID_TO = new Date('2026-07-18T00:00:00.000Z');
const PRIOR_UID_VALID_TO = new Date('2026-07-16T00:00:00.000Z');

function makeLockSlot(id: number) {
  return {
    id,
    lockId: id,
    lock: {
      id,
      externalId: `ext-${id}`,
      macAddress: 'AA:BB:CC:DD:EE:FF',
      timezoneOffset: 3600,
    },
    subSpace: {
      space: {
        floor: {
          floorNo: 2,
          building: { buildNo: 1 },
        },
      },
    },
  };
}

function makeUseCase(
  tenant: object | null = {
    timeZone: 'Europe/Madrid',
    omnilockHotelData: JSON.stringify({ hotelNumber: 1 }),
  },
) {
  const listLockSlotsUseCase = {
    execute: jest.fn().mockImplementation(({ ids }: { ids: number[] }) =>
      Promise.resolve({
        data: ids.map((id: number) => makeLockSlot(id)),
      }),
    ),
  };

  const requestContext = { tenant };

  return {
    useCase: new GetCardOsAccessCardUpsmParamsUseCase(
      requestContext as any,
      listLockSlotsUseCase as any,
      { execute: jest.fn() } as any,
      mockLogger,
    ),
    listLockSlotsUseCase,
  };
}

const baseDto = {
  lockSlotIds: [10],
  validFrom: VALID_FROM,
  validTo: VALID_TO,
  allowLockOut: true,
  skipWarning: true,
};

describe('GetCardOsAccessCardUpsmParamsUseCase — blackList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getActiveSettings as jest.Mock).mockResolvedValue({
      cardEncoderSectors: '0111111111111111',
    });
    (generateCardUpsmParams as jest.Mock).mockReturnValue({
      useACR: '1',
      cHotel: null,
      hotelInfo: 'hotel',
      upkeySectors: '0111111111111111',
      icKey: 'ic',
      signature: 'sig',
      upkeyList: [
        {
          list: [{ mac: 'AA:BB:CC:DD:EE:FF', endDate: 1 }],
          blackList: [{ uid: '8D18DFF0', endDate: 2 }],
        },
      ],
    });
  });

  it('forwards orchestrator-provided blackList entries with per-UID validTo', async () => {
    const { useCase } = makeUseCase();
    const blackList = [{ uid: '8D18DFF0', validTo: PRIOR_UID_VALID_TO }];

    await useCase.execute({ ...baseDto, blackList });

    expect(generateCardUpsmParams).toHaveBeenCalledWith(
      expect.objectContaining({
        blackList,
      }),
    );
  });

  it('maps blackListUids to blackList using request validTo when no orchestrator list is set', async () => {
    const { useCase } = makeUseCase();

    await useCase.execute({
      ...baseDto,
      blackListUids: ['8d18dff0', 'AABBCCDD'],
    });

    expect(generateCardUpsmParams).toHaveBeenCalledWith(
      expect.objectContaining({
        blackList: [
          { uid: '8d18dff0', validTo: VALID_TO },
          { uid: 'AABBCCDD', validTo: VALID_TO },
        ],
      }),
    );
  });

  it('prefers orchestrator blackList over blackListUids query param', async () => {
    const { useCase } = makeUseCase();
    const blackList = [{ uid: '8D18DFF0', validTo: PRIOR_UID_VALID_TO }];

    await useCase.execute({
      ...baseDto,
      blackList,
      blackListUids: ['SHOULD_NOT_WIN'],
    });

    expect(generateCardUpsmParams).toHaveBeenCalledWith(
      expect.objectContaining({ blackList }),
    );
  });

  it('omits blackList when neither orchestrator list nor query UIDs are provided', async () => {
    const { useCase } = makeUseCase();

    await useCase.execute(baseDto);

    expect(generateCardUpsmParams).toHaveBeenCalledWith(
      expect.objectContaining({
        blackList: undefined,
      }),
    );
  });

  it('wraps CardUpsmParamsError as UnprocessableEntityException', async () => {
    const { useCase } = makeUseCase();
    (generateCardUpsmParams as jest.Mock).mockImplementation(() => {
      throw new CardUpsmParamsError('invalid blackList');
    });

    await expect(
      useCase.execute({
        ...baseDto,
        blackList: [{ uid: 'BAD', validTo: VALID_TO }],
      }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it('passes excludeCardUid to generateCardUpsmParams', async () => {
    const { useCase } = makeUseCase();

    await useCase.execute({
      ...baseDto,
      blackList: [{ uid: '8D18DFF0', validTo: PRIOR_UID_VALID_TO }],
      excludeCardUid: '3323628346',
    });

    expect(generateCardUpsmParams).toHaveBeenCalledWith(
      expect.objectContaining({
        excludeBlackListUids: ['3323628346'],
      }),
    );
  });

  it('throws NotFoundException when tenant is missing', async () => {
    const { useCase } = makeUseCase(null);

    await expect(useCase.execute(baseDto)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('GetCardOsAccessCardUpsmParamsUseCase — entry limit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getActiveSettings as jest.Mock).mockResolvedValue({
      cardEncoderSectors: '0111111111111111',
    });
    (generateCardUpsmParams as jest.Mock).mockReturnValue({
      useACR: '1',
      cHotel: null,
      hotelInfo: 'hotel',
      upkeySectors: '0111111111111111',
      icKey: 'ic',
      signature: 'sig',
      upkeyList: [{ list: [], blackList: [] }],
    });
  });

  it('throws UnprocessableEntityException when list + blackList exceeds 40', async () => {
    const { useCase, listLockSlotsUseCase } = makeUseCase();
    const lockSlotIds = Array.from({ length: 25 }, (_, index) => index + 1);

    await expect(
      useCase.execute({
        ...baseDto,
        lockSlotIds,
        blackListUids: Array.from({ length: 16 }, (_, index) =>
          (index + 1).toString(16).padStart(8, '0').toUpperCase(),
        ),
      }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);

    expect(mockLogger.warn).toHaveBeenCalledWith(
      'GetCardOsAccessCardUpsmParamsUseCase',
      expect.stringContaining('CardUPSM entry limit exceeded'),
    );
    expect(listLockSlotsUseCase.execute).not.toHaveBeenCalled();
    expect(generateCardUpsmParams).not.toHaveBeenCalled();
  });

  it('allows exactly 40 combined list and blackList entries', async () => {
    const { useCase, listLockSlotsUseCase } = makeUseCase();
    const lockSlotIds = Array.from({ length: 20 }, (_, index) => index + 1);

    await useCase.execute({
      ...baseDto,
      lockSlotIds,
      blackListUids: Array.from({ length: 20 }, (_, index) =>
        (100 + index).toString(16).padStart(8, '0').toUpperCase(),
      ),
    });

    expect(listLockSlotsUseCase.execute).toHaveBeenCalledTimes(1);
    expect(listLockSlotsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ids: lockSlotIds,
        includeNestedParents: true,
        limit: -1,
      }),
    );
    expect(generateCardUpsmParams).toHaveBeenCalled();
  });
});
