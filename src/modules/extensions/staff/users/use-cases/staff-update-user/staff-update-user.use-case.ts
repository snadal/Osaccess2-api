import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { UpdateUserDto } from 'src/modules/core/iam/users/use-cases/update-user/update-user.dto';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateUserDto } from './staff-update-user.dto';

/** Validated request body plus route `id` (`id` is not accepted in JSON). */
export type StaffUpdateUserCommand = StaffUpdateUserDto & { id: number };

@Injectable({ scope: Scope.REQUEST })
export class StaffUpdateUserUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    dto: StaffUpdateUserCommand,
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
        'User does not belong to Staff extension.',
      );
    }

    const { extension: _extension, ...rest } = dto as UpdateUserDto;

    return this.updateUserUseCase.execute(rest as UpdateUserDto);
  }
}
