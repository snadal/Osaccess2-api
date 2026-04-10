import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { ListMethodsUseCase } from 'src/modules/core/methods/use-cases/list-methods/list-methods.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementListMethodsDto } from './staff-management-list-methods.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListMethodsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listMethodsUseCase: ListMethodsUseCase,
  ) {}

  async execute(
    dto: StaffManagementListMethodsDto,
  ): Promise<CommonListResponseDto<Method>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listMethodsUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
