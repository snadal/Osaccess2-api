import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import {
  CONFLICTING_RESERVATIONS_ERROR_CODE,
  findConflictingReservedAccessPolicies,
  resolveConflictTargetIds,
} from 'src/modules/core/access/access-policies/shared/access-policy-reservation-conflict.util';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import {
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SubSpace,
} from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

import { HotelKeycardOfflinePrepareService } from '../hotel-keycard-offline-prepare.service';
import {
  PrepareHotelCheckInDto,
  PrepareHotelCheckInResDto,
} from './prepare-hotel-check-in.dto';

@Injectable({ scope: Scope.REQUEST })
export class PrepareHotelCheckInUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly hotelKeycardOfflinePrepareService: HotelKeycardOfflinePrepareService,
  ) {}

  async execute(
    dto: PrepareHotelCheckInDto,
  ): Promise<PrepareHotelCheckInResDto> {
    const {
      validFrom,
      validTo,
      spaceIds,
      subSpaceIds,
      keycardUid,
      skipWarningForConflictingAccessPolicies = false,
      invalidateConflictingAccessPolicies = false,
    } = dto;

    await this.assertFastRecordingEnabled();

    if (!validFrom || !validTo) {
      throw new BadRequestException('validFrom and validTo are required.');
    }
    if (validFrom >= validTo) {
      throw new UnprocessableEntityException(
        'The validFrom date must be before the validTo date.',
      );
    }
    if (!spaceIds?.length && !subSpaceIds?.length) {
      throw new BadRequestException(
        'At least one of spaceIds or subSpaceIds must be provided.',
      );
    }

    let spaces: Space[] = [];
    let subSpaces: SubSpace[] = [];
    if (spaceIds?.length) {
      spaces = (await this.listSpacesUseCase.execute({ ids: spaceIds })).data;
    }
    if (subSpaceIds?.length) {
      subSpaces = (
        await this.listSubSpacesUseCase.execute({
          ids: subSpaceIds,
          includeRelations: [SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE],
        })
      ).data;
    }
    if (spaces.length === 0 && subSpaces.length === 0) {
      throw new UnprocessableEntityException(
        'Spaces or SubSpaces provided are not valid.',
      );
    }

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);
    const { spaceIds: conflictSpaceIds, subSpaceIds: conflictSubSpaceIds } =
      resolveConflictTargetIds(spaces, subSpaces);
    const conflictingAccessPolicies =
      await findConflictingReservedAccessPolicies(accessPolicyRepository, {
        validFrom,
        validTo,
        targetSpaceIds: conflictSpaceIds,
        targetSubSpaceIds: conflictSubSpaceIds,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        includeHotelGuestOwners: true,
      });

    if (
      conflictingAccessPolicies.length > 0 &&
      skipWarningForConflictingAccessPolicies === false &&
      invalidateConflictingAccessPolicies === false
    ) {
      throw new UnprocessableEntityException({
        message:
          'Conflicting access-policies found, skipping access-policy creation.',
        extensions: {
          code: CONFLICTING_RESERVATIONS_ERROR_CODE,
          conflictingAccessPolicyIds: conflictingAccessPolicies.map(
            policy => policy.id,
          ),
        },
      });
    }

    return this.hotelKeycardOfflinePrepareService.execute({
      spaceIds: spaces.map(space => space.id),
      subSpaceIds: subSpaces.map(subSpace => subSpace.id),
      validFrom,
      validTo,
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
