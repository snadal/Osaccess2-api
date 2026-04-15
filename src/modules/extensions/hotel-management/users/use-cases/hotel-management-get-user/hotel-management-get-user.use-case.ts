import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { HotelManagementGetUserDto } from './hotel-management-get-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementGetUserUseCase {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  async execute(
    dto: HotelManagementGetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    const response = await this.getUserUseCase.execute(dto);
    const user = response.data;

    if (
      user.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'User does not belong to Hotel Management extension.',
      );
    }

    return response;
  }
}
