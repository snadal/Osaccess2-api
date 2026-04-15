import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { DeleteUserDto } from 'src/modules/core/iam/users/use-cases/delete-user/delete-user.dto';
import { DeleteUserUseCase } from 'src/modules/core/iam/users/use-cases/delete-user/delete-user.use-case';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { HotelManagementDeleteUserDto } from './hotel-management-delete-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementDeleteUserUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  async execute(
    dto: HotelManagementDeleteUserDto,
  ): Promise<CommonDeleteResponseDto> {
    const { id } = dto;
    if (!id) {
      throw new BadRequestException('User id is required');
    }

    const userResponse = await this.getUserUseCase.execute({ id });
    const user: User = userResponse.data;

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Hotel Management extension.',
      );
    }

    return this.deleteUserUseCase.execute({ id } as DeleteUserDto);
  }
}
