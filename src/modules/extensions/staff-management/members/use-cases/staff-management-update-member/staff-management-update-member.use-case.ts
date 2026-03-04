import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { UpdateUserDto } from 'src/modules/core/users/use-cases/update-user/update-user.dto';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateMemberDto } from './staff-management-update-member.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementUpdateMemberUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    dto: StaffManagementUpdateMemberDto,
  ): Promise<CommonSingleResponseDto<User>> {
    const { id } = dto;
    if (!id) {
      throw new BadRequestException('User id is required');
    }

    const userResponse = await this.getUserUseCase.execute({ id });
    const user = userResponse.data;

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updateUserUseCase.execute(rest as UpdateUserDto);
  }
}
