import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ACCESS_KEY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';

import {
  AssembleUserActiveMobileKeysService,
  collectActiveMobileCredentialIds,
  isActiveMobileKey,
} from './assemble-user-active-mobile-keys.service';

describe('AssembleUserActiveMobileKeysService', () => {
  const listAccessKeysUseCase = {
    execute: jest.fn(),
  };
  const lockSlotQueryBuilder = {
    where: jest.fn(),
    leftJoinAndSelect: jest.fn(),
    addSelect: jest.fn(),
    getMany: jest.fn(),
  };
  const repositoryService = {
    getRepository: jest.fn(),
  };

  const lockRepository = {
    metadata: {
      name: 'Lock',
      columns: [{ propertyName: 'data' }],
      relationIds: [],
    },
  };

  const lockSlotRepository = {
    createQueryBuilder: () => lockSlotQueryBuilder,
    metadata: {
      name: 'LockSlot',
      columns: [{ propertyName: 'id' }],
      relationIds: [],
    },
  };

  const service = new AssembleUserActiveMobileKeysService(
    listAccessKeysUseCase as any,
    repositoryService as any,
  );

  const user = { id: 7, name: 'Ada' } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    lockSlotQueryBuilder.where.mockReturnValue(lockSlotQueryBuilder);
    lockSlotQueryBuilder.leftJoinAndSelect.mockReturnValue(
      lockSlotQueryBuilder,
    );
    lockSlotQueryBuilder.addSelect.mockReturnValue(lockSlotQueryBuilder);
    lockSlotQueryBuilder.getMany.mockResolvedValue([]);
    repositoryService.getRepository.mockImplementation(entity => {
      if (entity === Lock) {
        return Promise.resolve(lockRepository);
      }
      if (entity === LockSlot) {
        return Promise.resolve(lockSlotRepository);
      }
      throw new Error(`Unexpected repository: ${entity?.name}`);
    });
  });

  it('returns empty keys without listing when there are no mobile credentials', async () => {
    const result = await service.assemble({
      user,
      credentials: [
        { id: 1, type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE },
      ] as any,
    });

    expect(listAccessKeysUseCase.execute).not.toHaveBeenCalled();
    expect(repositoryService.getRepository).not.toHaveBeenCalled();
    expect(result).toEqual({ user, keys: [] });
  });

  it('lists MOBILE_KEY access-keys and drops invalidated ones', async () => {
    const activeKey = {
      id: 10,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      isActive: true,
      isInvalidated: false,
    };
    const invalidatedKey = {
      id: 11,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      isActive: true,
      isInvalidated: true,
    };
    listAccessKeysUseCase.execute.mockResolvedValue({
      data: [activeKey, invalidatedKey],
    });

    const result = await service.assemble({
      user,
      credentials: [
        {
          id: 3,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
          isActive: true,
        },
      ] as any,
    });

    expect(listAccessKeysUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        accessCredentialIds: [3],
        types: [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY],
        includeDeleted: false,
        includeRelations: [ACCESS_KEY_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
        page: 1,
        limit: 500,
      }),
    );
    expect(repositoryService.getRepository).not.toHaveBeenCalled();
    expect(result.keys).toEqual([activeKey]);
    expect(result.user).toBe(user);
  });

  it('attaches lockSlot.lock with master lockData even when lockSlot.lockId is missing', async () => {
    const lockSlot = { id: 15, name: 'Room 101' };
    const activeKey = {
      id: 10,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      isActive: true,
      isInvalidated: false,
      value: 'authorized-user-lockData',
      lockSlot,
    };
    listAccessKeysUseCase.execute.mockResolvedValue({ data: [activeKey] });
    lockSlotQueryBuilder.getMany.mockResolvedValue([
      {
        id: 15,
        name: 'Room 101',
        lockId: 8,
        lock: {
          id: 8,
          alias: 'Room 101',
          externalId: '8278629',
          data: 'master-account-lockData',
        },
      },
    ]);

    const result = await service.assemble({
      user,
      credentials: [
        {
          id: 3,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
          isActive: true,
        },
      ] as any,
    });

    expect(lockSlotQueryBuilder.where).toHaveBeenCalledWith(
      'lockSlot.id IN (:...lockSlotIds)',
      { lockSlotIds: [15] },
    );
    expect(lockSlotQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'lockSlot.lock',
      'lock',
    );
    expect(result.keys[0].lockSlot.lock).toEqual({
      id: 8,
      alias: 'Room 101',
      externalId: '8278629',
      data: 'master-account-lockData',
    });
    expect(result.keys[0].lockSlot.lockId).toBe(8);
    expect(result.keys[0].value).toBe('authorized-user-lockData');
  });

  it('resolves lock slots from key.lockSlotId when lockSlot was not included', async () => {
    const activeKey = {
      id: 10,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      isActive: true,
      isInvalidated: false,
      lockSlotId: 15,
    };
    listAccessKeysUseCase.execute.mockResolvedValue({ data: [activeKey] });
    lockSlotQueryBuilder.getMany.mockResolvedValue([
      {
        id: 15,
        name: 'Room 101',
        lock: { id: 8, data: 'master-account-lockData' },
      },
    ]);

    const result = await service.assemble({
      user,
      credentials: [
        {
          id: 3,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
          isActive: true,
        },
      ] as any,
    });

    expect(result.keys[0].lockSlot.lock).toEqual({
      id: 8,
      data: 'master-account-lockData',
    });
  });
});

describe('collectActiveMobileCredentialIds', () => {
  it('keeps active MOBILE_KEY credentials only', () => {
    expect(
      collectActiveMobileCredentialIds([
        {
          id: 1,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
          isActive: true,
        },
        {
          id: 2,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
          isActive: false,
        },
        {
          id: 3,
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
          isActive: true,
        },
      ] as any),
    ).toEqual([1]);
  });
});

describe('isActiveMobileKey', () => {
  it('rejects invalidated or non-mobile keys', () => {
    expect(
      isActiveMobileKey({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        isActive: true,
        isInvalidated: false,
      } as any),
    ).toBe(true);
    expect(
      isActiveMobileKey({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        isActive: true,
        isInvalidated: true,
      } as any),
    ).toBe(false);
    expect(
      isActiveMobileKey({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        isActive: true,
        isInvalidated: false,
      } as any),
    ).toBe(false);
  });
});
