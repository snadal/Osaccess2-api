import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  type AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { type GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { type AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { type LookupAccessKeyByCardUidService } from 'src/modules/core/access/access-keys/shared/lookup-access-key-by-card-uid.service';
import { type AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { type GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { HotelLookupAccessByCardUidUseCase } from './hotel-lookup-access-by-card-uid.use-case';

describe('HotelLookupAccessByCardUidUseCase', () => {
  const lookupAccessKeyByCardUidService = {
    findByCardUid: jest.fn(),
  } as unknown as jest.Mocked<LookupAccessKeyByCardUidService>;

  const getAccessCredentialUseCase = {
    execute: jest.fn(),
  } as unknown as jest.Mocked<GetAccessCredentialUseCase>;

  const getAccessPolicyUseCase = {
    execute: jest.fn(),
  } as unknown as jest.Mocked<GetAccessPolicyUseCase>;

  const useCase = new HotelLookupAccessByCardUidUseCase(
    lookupAccessKeyByCardUidService,
    getAccessCredentialUseCase,
    getAccessPolicyUseCase,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws when card UID is empty', async () => {
    await expect(useCase.execute({ value: '  ' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('returns aggregated access context for a hotel keycard UID', async () => {
    const cardUid = '3323628346';
    const accessKey = {
      id: 10,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      accessCredentialId: 20,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
      value: 'C61A8B3A',
    } as AccessKey;
    const accessCredential = {
      id: 20,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      accessPolicyId: 30,
      spaces: [{ id: 1, code: '101' }],
    } as unknown as AccessCredential;
    const accessPolicy = {
      id: 30,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      code: 'RES-001',
      owner: { id: 5, email: 'guest@example.com' },
    } as AccessPolicy;

    lookupAccessKeyByCardUidService.findByCardUid.mockResolvedValue(accessKey);
    getAccessCredentialUseCase.execute.mockResolvedValue({
      data: accessCredential,
    });
    getAccessPolicyUseCase.execute.mockResolvedValue({ data: accessPolicy });

    const result = await useCase.execute({ value: cardUid });

    expect(lookupAccessKeyByCardUidService.findByCardUid).toHaveBeenCalledWith({
      cardUid,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    });
    expect(result.data).toEqual({
      cardUid,
      accessKey,
      accessCredential,
      accessPolicy,
    });
  });

  it('throws not found when no access key matches the UID', async () => {
    lookupAccessKeyByCardUidService.findByCardUid.mockResolvedValue(null);

    await expect(
      useCase.execute({ value: '9999999999' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
