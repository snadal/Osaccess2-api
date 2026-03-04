import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { DeleteUserDto } from 'src/modules/core/users/use-cases/delete-user/delete-user.dto';
import { DeleteUserUseCase } from 'src/modules/core/users/use-cases/delete-user/delete-user.use-case';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { StaffManagementDeleteMemberDto } from './staff-management-delete-member.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementDeleteMemberUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  async execute(
    dto: StaffManagementDeleteMemberDto,
  ): Promise<CommonDeleteResponseDto> {
    const { id } = dto;
    if (!id) {
      throw new BadRequestException('User id is required');
    }

    const userResponse = await this.getUserUseCase.execute({ id });
    const user: User = userResponse.data;

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff Management extension.',
      );
    }

    return this.deleteUserUseCase.execute({ id } as DeleteUserDto);
  }
}
