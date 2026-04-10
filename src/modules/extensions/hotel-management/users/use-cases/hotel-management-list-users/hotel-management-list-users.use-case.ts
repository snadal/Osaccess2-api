import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementListUsersDto } from './hotel-management-list-users.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementListUsersUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    dto: HotelManagementListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listUsersUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT],
    });
  }
}
