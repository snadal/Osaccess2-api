import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { StaffGetUserDto } from './staff-get-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffGetUserUseCase {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  async execute(dto: StaffGetUserDto): Promise<CommonSingleResponseDto<User>> {
    const includeRelations = ClassTransformerUtils.transformToStringArray(
      dto.includeRelations,
    ).filter(
      relation => relation !== USER_ENTITY_INCLUDE_ENUM.ROLE,
    ) as USER_ENTITY_INCLUDE_ENUM[];

    const response = await this.getUserUseCase.execute({
      ...dto,
      includeRelations:
        includeRelations.length > 0 ? includeRelations : undefined,
    });
    const user = response.data;

    if (user.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff extension.',
      );
    }

    return response;
  }
}
