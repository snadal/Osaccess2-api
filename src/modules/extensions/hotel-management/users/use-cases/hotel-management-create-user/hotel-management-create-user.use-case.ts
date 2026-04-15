import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { CreateUserUseCase } from 'src/modules/core/iam/users/use-cases/create-user/create-user.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateUserDto } from './hotel-management-create-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementCreateUserUseCase {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  async execute(
    dto: HotelManagementCreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    if (!dto.name) {
      throw new BadRequestException('Name is required');
    }

    return this.createUserUseCase.execute({
      ...dto,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
    });
  }
}
