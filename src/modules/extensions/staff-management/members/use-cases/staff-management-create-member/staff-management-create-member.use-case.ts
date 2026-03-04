import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/users/use-cases/create-user/create-user.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateMemberDto } from './staff-management-create-member.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementCreateMemberUseCase {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  async execute(
    dto: StaffManagementCreateMemberDto,
  ): Promise<CommonSingleResponseDto<User>> {
    if (!dto.name) {
      throw new BadRequestException('Name is required');
    }

    return this.createUserUseCase.execute({
      ...dto,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    });
  }
}
