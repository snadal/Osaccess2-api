import {
  Inject,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { StaffManagementGetMemberDto } from './staff-management-get-member.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGetMemberUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(
    dto: StaffManagementGetMemberDto,
  ): Promise<CommonSingleResponseDto<User>> {
    const response = await this.getUserUseCase.execute(dto);
    const user = response.data;

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
