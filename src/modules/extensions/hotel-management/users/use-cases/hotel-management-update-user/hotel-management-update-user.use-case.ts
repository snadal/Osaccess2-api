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

import { HotelManagementUpdateUserDto } from './hotel-management-update-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementUpdateUserUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    dto: HotelManagementUpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    const { id } = dto;
    if (!id) {
      throw new BadRequestException('User id is required');
    }

    const userResponse = await this.getUserUseCase.execute({ id });
    const user = userResponse.data;

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Hotel Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updateUserUseCase.execute(rest as UpdateUserDto);
  }
}
