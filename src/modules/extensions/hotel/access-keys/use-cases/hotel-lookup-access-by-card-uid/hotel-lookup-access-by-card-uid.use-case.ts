import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { LookupAccessKeyByCardUidService } from 'src/modules/core/access/access-keys/shared/lookup-access-key-by-card-uid.service';
import { ACCESS_POLICY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { HotelLookupAccessByCardUidDto } from './hotel-lookup-access-by-card-uid.dto';
import { HotelLookupAccessByCardUidResponseDto } from './hotel-lookup-access-by-card-uid.response';

@Injectable({ scope: Scope.REQUEST })
export class HotelLookupAccessByCardUidUseCase {
  constructor(
    private readonly lookupAccessKeyByCardUidService: LookupAccessKeyByCardUidService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
  ) {}

  async execute(
    dto: HotelLookupAccessByCardUidDto,
  ): Promise<HotelLookupAccessByCardUidResponseDto> {
    const cardUid = dto.value?.trim();

    if (!cardUid) {
      throw new BadRequestException(
        'Card UID is required. Provide the decimal UID read from the NFC encoder.',
      );
    }

    const accessKey = await this.lookupAccessKeyByCardUidService.findByCardUid({
      cardUid,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    });

    if (!accessKey) {
      throw new NotFoundException(
        `No hotel access key found for card UID ${cardUid}. The card may be unregistered, still provisioning (online queues), or belong to another extension.`,
      );
    }

    const accessCredentialId = accessKey.accessCredentialId;

    if (accessCredentialId === null || accessCredentialId === undefined) {
      throw new UnprocessableEntityException(
        'AccessKey is not linked to an access credential.',
      );
    }

    const { data: accessCredential } =
      await this.getAccessCredentialUseCase.execute({
        id: accessCredentialId,
        includeDeleted: true,
        includeRelations: [
          ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SPACES,
          ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.BUILDINGS,
          ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.FLOORS,
          ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });

    if (
      accessCredential.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL
    ) {
      throw new UnprocessableEntityException(
        'AccessCredential does not belong to Hotel extension.',
      );
    }

    const accessPolicyId = accessCredential.accessPolicyId;

    if (accessPolicyId === null || accessPolicyId === undefined) {
      throw new UnprocessableEntityException(
        'AccessCredential is not linked to a reservation (access policy).',
      );
    }

    const { data: accessPolicy } = await this.getAccessPolicyUseCase.execute({
      id: accessPolicyId,
      includeDeleted: true,
      includeRelations: [
        ACCESS_POLICY_ENTITY_INCLUDE_ENUM.OWNER,
        ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SPACES,
      ],
    });

    if (accessPolicy.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL) {
      throw new UnprocessableEntityException(
        'AccessPolicy does not belong to Hotel extension.',
      );
    }

    return {
      data: {
        cardUid,
        accessKey,
        accessCredential,
        accessPolicy,
      },
    };
  }
}
