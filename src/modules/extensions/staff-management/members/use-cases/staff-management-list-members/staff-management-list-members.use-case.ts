import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListMembersDto } from './staff-management-list-members.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListMembersUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    dto: StaffManagementListMembersDto,
  ): Promise<CommonListResponseDto<User>> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listUsersUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
