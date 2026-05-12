import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { UpdateAccessPolicyDto } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.dto';
import { UpdateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffUpdateAccessPolicyDto } from './staff-update-access-policy.dto';

/** Validated request body plus route `id` (`id` is not accepted in JSON). */
export type StaffUpdateAccessPolicyCommand = StaffUpdateAccessPolicyDto & {
  id: number;
};

@Injectable({ scope: Scope.REQUEST })
export class StaffUpdateAccessPolicyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
  ) {}

  async execute(
    dto: StaffUpdateAccessPolicyCommand,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('AccessPolicy id is required');
    }

    const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
      id,
    });
    const accessPolicy = accessPolicyResponse.data;

    if (
      accessPolicy.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessPolicy does not belong to Staff extension.',
      );
    }

    const { extension: _extension, ...rest } = dto as UpdateAccessPolicyDto;

    return this.updateAccessPolicyUseCase.execute(
      rest as UpdateAccessPolicyDto,
    );
  }
}
