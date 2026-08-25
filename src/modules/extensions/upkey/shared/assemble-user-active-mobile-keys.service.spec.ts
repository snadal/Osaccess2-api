import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ACCESS_KEY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-keys/entities/access-key.entity';

import {
  AssembleUserActiveMobileKeysService,
  collectActiveMobileCredentialIds,
  isActiveMobileKey,
} from './assemble-user-active-mobile-keys.service';

describe('AssembleUserActiveMobileKeysService', () => {
  const listAccessKeysUseCase = {
    execute: jest.fn(),
  };
  const lockQueryBuilder = {
    where: jest.fn(),
    addSelect: jest.fn(),
    getMany: jest.fn(),
  };
  const repositoryService = {
    getRepository: jest.fn(),
  };

  const service = new AssembleUserActiveMobileKeysService(
    listAccessKeysUseCase as any,
    repositoryService as any,
  );

  const user = { id: 7, name: 'Ada' } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    lockQueryBuilder.where.mockReturnValue(lockQueryBuilder);
    lockQueryBuilder.addSelect.mockReturnValue(lockQueryBuilder);
    lockQueryBuilder.getMany.mockResolvedValue([]);
    repositoryService.getRepository.mockResolvedValue({
      createQueryBuilder: () => lockQueryBuilder,
      metadata: {
        name: 'Lock',
        columns: [{ propertyName: 'data' }],
        relationIds: [],
      },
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

  it('attaches lockSlot.lock with master lockData (alias, externalId, data)', async () => {
    const lockSlot = { id: 15, name: 'Room 101', lockId: 8 };
    const activeKey = {
      id: 10,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      isActive: true,
      isInvalidated: false,
      value: 'authorized-user-lockData',
      lockSlot,
    };
    listAccessKeysUseCase.execute.mockResolvedValue({ data: [activeKey] });
    lockQueryBuilder.getMany.mockResolvedValue([
      {
        id: 8,
        alias: 'Room 101',
        externalId: '8278629',
        data: 'master-account-lockData',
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

    expect(lockQueryBuilder.where).toHaveBeenCalledWith(
      'Lock.id IN (:...lockIds)',
      { lockIds: [8] },
    );
    expect(result.keys[0].lockSlot.lock).toEqual({
      id: 8,
      alias: 'Room 101',
      externalId: '8278629',
      data: 'master-account-lockData',
    });
    expect(result.keys[0].value).toBe('authorized-user-lockData');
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
