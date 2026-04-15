import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementCreateAccessPolicyDto } from './hotel-management-create-access-policy.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementCreateAccessPolicyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
  ) {}

  async execute(
    dto: HotelManagementCreateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    const tenant = this.requestContext.tenant;
    const userFromRequest = this.requestContext.currentUser;

    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }
    if (!userFromRequest?.id) {
      throw new BadRequestException('Authenticated user not found');
    }

    return this.createAccessPolicyUseCase.execute({
      ...dto,
      createdById: userFromRequest.id,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
    } as any);
  }
}
