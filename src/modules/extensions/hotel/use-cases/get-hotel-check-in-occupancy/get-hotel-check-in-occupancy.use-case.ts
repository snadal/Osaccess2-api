import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import {
  collectOccupiedSpaceIdsFromPolicies,
  findOverlappingReservedAccessPolicies,
} from 'src/modules/core/access/access-policies/shared/access-policy-reservation-conflict.util';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

import {
  GetHotelCheckInOccupancyDto,
  GetHotelCheckInOccupancyResDto,
} from './get-hotel-check-in-occupancy.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetHotelCheckInOccupancyUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(
    dto: GetHotelCheckInOccupancyDto,
  ): Promise<GetHotelCheckInOccupancyResDto> {
    const { validFrom, validTo } = dto;

    if (!validFrom || !validTo) {
      throw new BadRequestException('validFrom and validTo are required.');
    }

    if (validFrom >= validTo) {
      throw new BadRequestException('validFrom must be before validTo.');
    }

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);

    const overlappingPolicies = await findOverlappingReservedAccessPolicies(
      accessPolicyRepository,
      {
        validFrom,
        validTo,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        includeHotelGuestOwners: true,
      },
    );

    return {
      spaceIds: collectOccupiedSpaceIdsFromPolicies(overlappingPolicies),
    };
  }
}
