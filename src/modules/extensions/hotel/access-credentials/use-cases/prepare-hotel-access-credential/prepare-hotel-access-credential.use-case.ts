import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_POLICY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { HotelKeycardOfflinePrepareService } from 'src/modules/extensions/hotel/use-cases/hotel-keycard-offline-prepare.service';
import { PrepareHotelCheckInResDto } from 'src/modules/extensions/hotel/use-cases/prepare-hotel-check-in/prepare-hotel-check-in.dto';

import { PrepareHotelAccessCredentialDto } from './prepare-hotel-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class PrepareHotelAccessCredentialUseCase {
  constructor(
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly hotelKeycardOfflinePrepareService: HotelKeycardOfflinePrepareService,
  ) {}

  async execute(
    dto: PrepareHotelAccessCredentialDto,
  ): Promise<PrepareHotelCheckInResDto> {
    await this.assertFastRecordingEnabled();

    const { accessPolicyId, keycardUid } = dto;
    if (!accessPolicyId) {
      throw new BadRequestException('accessPolicyId is required');
    }

    const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
      id: accessPolicyId,
      includeRelations: [
        ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SPACES,
        ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SUB_SPACES,
      ],
    });
    const accessPolicy = accessPolicyResponse.data;

    if (accessPolicy.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL) {
      throw new BadRequestException(
        'AccessPolicy does not belong to Hotel extension.',
      );
    }

    return this.hotelKeycardOfflinePrepareService.execute({
      spaceIds: accessPolicy.spaceIds ?? [],
      subSpaceIds: accessPolicy.subSpaceIds ?? [],
      validFrom: accessPolicy.validFrom,
      validTo: accessPolicy.validTo,
      keycardUid,
    });
  }

  private async assertFastRecordingEnabled(): Promise<void> {
    const settings = await getActiveSettings(this.getSettingsUseCase);
    if (!settings?.hotelFastKeycardRecording) {
      throw new UnprocessableEntityException(
        'Fast keycard recording is disabled for this tenant.',
      );
    }
  }
}
