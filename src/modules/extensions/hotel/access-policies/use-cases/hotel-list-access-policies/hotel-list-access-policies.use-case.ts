import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ListAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/list-access-policy/list-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelListAccessPoliciesDto } from './hotel-list-access-policies.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelListAccessPoliciesUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listAccessPolicyUseCase: ListAccessPolicyUseCase,
  ) {}

  async execute(
    dto: HotelListAccessPoliciesDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, openReservationsOnly, ...rest } = dto;

    const response = await this.listAccessPolicyUseCase.execute({
      ...rest,
      openReservationsOnly,
      extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL],
    });

    if (openReservationsOnly) {
      // Total count includes soft-deleted stays (cancelled / conflict-replaced).
      const allReservationsResponse =
        await this.listAccessPolicyUseCase.execute({
          ...rest,
          page: 1,
          limit: 1,
          includeDeleted: true,
          extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL],
        });

      const openTotal = response.meta.pagination?.total ?? 0;
      const allTotal =
        allReservationsResponse.meta.pagination?.total ?? openTotal;

      response.meta.counts = {
        closedReservations: Math.max(0, allTotal - openTotal),
      };
    }

    return response;
  }
}
