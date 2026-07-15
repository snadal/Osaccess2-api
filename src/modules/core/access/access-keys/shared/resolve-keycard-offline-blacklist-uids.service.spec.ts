/**
 * Unit tests for ResolveKeycardOfflineBlackListUidsService.
 *
 * Validates UID + per-source validTo resolution for CardOSAccess blackList.
 */

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
  },
}));

import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RepositoryUtils } from 'src/shared/common/utils';

import { ResolveKeycardOfflineBlackListUidsService } from './resolve-keycard-offline-blacklist-uids.service';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

const NEW_FROM = new Date('2026-07-15T00:00:00.000Z');
const NEW_TO = new Date('2026-07-18T00:00:00.000Z');

function makeRepositoryService() {
  const queryBuilder = {
    innerJoin: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
  };

  return {
    getRepository: jest.fn().mockResolvedValue({
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    }),
    queryBuilder,
  };
}

function makeService(repoService = makeRepositoryService()) {
  return {
    service: new ResolveKeycardOfflineBlackListUidsService(
      { getRepository: repoService.getRepository } as any,
      mockLogger,
    ),
    repoService,
  };
}

function makeUpsmJsonValue(): string {
  return JSON.stringify({
    useACR: '1',
    hotelInfo: 'abc',
    icKey: 'key',
    signature: 'sig',
    upkeySectors: 'sectors',
    upkeyList: [],
  });
}

describe('ResolveKeycardOfflineBlackListUidsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
    ]);
  });

  it('returns an empty array when scope has no spaces or sub-spaces', async () => {
    const { service, repoService } = makeService();

    const result = await service.resolve({
      spaceIds: [],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([]);
    expect(repoService.getRepository).not.toHaveBeenCalled();
  });

  it('queries recorded keys with includeDeleted filter', async () => {
    const { service } = makeService();

    await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
      excludeAccessCredentialId: 99,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    });

    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalledWith({
      queryBuilder: expect.any(Object),
      alias: 'accessKey',
      includeDeleted: true,
    });
  });

  it('includes active recorded keys that overlap the new credential window', async () => {
    const uidValidTo = new Date('2026-07-16T12:00:00.000Z');
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 10,
          value: '3323628346',
          validTo: uidValidTo,
          accessCredential: { validTo: uidValidTo },
        },
      ],
    ]);

    const { service } = makeService();
    const result = await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([
      {
        uid: BigInt('3323628346').toString(16).toUpperCase(),
        validTo: uidValidTo,
      },
    ]);
  });

  it('maps decimal UID values to hex with key validTo', async () => {
    const uidValidTo = new Date('2026-07-16T12:00:00.000Z');
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 1,
          value: '2370121712',
          validTo: uidValidTo,
          accessCredential: { validTo: new Date('2026-01-01T00:00:00.000Z') },
        },
      ],
    ]);

    const { service } = makeService();
    const result = await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([
      {
        uid: BigInt('2370121712').toString(16).toUpperCase(),
        validTo: uidValidTo,
      },
    ]);
  });

  it('falls back to credential validTo when key validTo is null', async () => {
    const credentialValidTo = new Date('2026-07-17T00:00:00.000Z');
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 2,
          value: '8D18DFF0',
          validTo: null,
          accessCredential: { validTo: credentialValidTo },
        },
      ],
    ]);

    const { service } = makeService();
    const result = await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([{ uid: '8D18DFF0', validTo: credentialValidTo }]);
  });

  it('skips keys whose value is still UPSM JSON', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 3,
          value: makeUpsmJsonValue(),
          validTo: NEW_TO,
          accessCredential: { validTo: NEW_TO },
        },
      ],
    ]);

    const { service } = makeService();
    const result = await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([]);
  });

  it('skips keys without any resolvable validTo', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 4,
          value: '8D18DFF0',
          validTo: null,
          accessCredential: { validTo: null },
        },
      ],
    ]);

    const { service } = makeService();
    const result = await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([]);
  });

  it('keeps the latest validTo when the same UID appears on multiple keys', async () => {
    const earlier = new Date('2026-07-16T00:00:00.000Z');
    const later = new Date('2026-07-20T00:00:00.000Z');

    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 5,
          value: '8D18DFF0',
          validTo: earlier,
          accessCredential: { validTo: earlier },
        },
        {
          id: 6,
          value: '8d18dff0',
          validTo: later,
          accessCredential: { validTo: later },
        },
      ],
    ]);

    const { service } = makeService();
    const result = await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([{ uid: '8D18DFF0', validTo: later }]);
  });

  it('returns distinct UIDs each with its own validTo', async () => {
    const firstValidTo = new Date('2026-07-16T00:00:00.000Z');
    const secondValidTo = new Date('2026-07-17T00:00:00.000Z');

    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 7,
          value: '8D18DFF0',
          validTo: firstValidTo,
          accessCredential: { validTo: firstValidTo },
        },
        {
          id: 8,
          value: 'AABBCCDD',
          validTo: secondValidTo,
          accessCredential: { validTo: secondValidTo },
        },
      ],
    ]);

    const { service } = makeService();
    const result = await service.resolve({
      spaceIds: [10],
      subSpaceIds: [20],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(result).toEqual([
      { uid: '8D18DFF0', validTo: firstValidTo },
      { uid: 'AABBCCDD', validTo: secondValidTo },
    ]);
  });

  it('logs resolved UID summaries when matches are found', async () => {
    const validTo = new Date('2026-07-16T00:00:00.000Z');
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 9,
          value: '8D18DFF0',
          validTo,
          accessCredential: { validTo },
        },
      ],
    ]);

    const { service } = makeService();
    await service.resolve({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
    });

    expect(mockLogger.debug).toHaveBeenCalledWith(
      'ResolveKeycardOfflineBlackListUidsService',
      expect.stringContaining('8D18DFF0'),
    );
  });
});

describe('ResolveKeycardOfflineBlackListUidsService — assertCardUidNotBlacklisted', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws KEYCARD_UID_BLACKLISTED when the card UID matches a resolved entry', async () => {
    const validTo = new Date('2026-07-16T00:00:00.000Z');
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 9,
          value: '3323628346',
          validTo,
          accessCredential: { validTo },
        },
      ],
    ]);

    const { service } = makeService();

    await expect(
      service.assertCardUidNotBlacklisted({
        spaceIds: [10],
        subSpaceIds: [],
        validFrom: NEW_FROM,
        validTo: NEW_TO,
        keycardUid: '3323628346',
      }),
    ).rejects.toMatchObject({
      response: {
        extensions: {
          code: 'KEYCARD_UID_BLACKLISTED',
          blockedUntil: validTo.toISOString(),
        },
      },
    });
  });

  it('returns the resolved blackList when the card UID is allowed', async () => {
    const validTo = new Date('2026-07-16T00:00:00.000Z');
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 9,
          value: '8D18DFF0',
          validTo,
          accessCredential: { validTo },
        },
      ],
    ]);

    const { service } = makeService();
    const blackList = await service.assertCardUidNotBlacklisted({
      spaceIds: [10],
      subSpaceIds: [],
      validFrom: NEW_FROM,
      validTo: NEW_TO,
      keycardUid: 'AABBCCDD',
    });

    expect(blackList).toEqual([{ uid: '8D18DFF0', validTo }]);
  });
});
