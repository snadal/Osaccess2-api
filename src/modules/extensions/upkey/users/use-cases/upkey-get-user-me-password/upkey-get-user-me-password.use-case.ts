import { createHash } from 'node:crypto';

import {
  Injectable,
  Scope,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import {
  UpkeyGetUserMePasswordDto,
  UpkeyGetUserMePasswordResponseDto,
} from './upkey-get-user-me-password.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetUserMePasswordUseCase {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  async execute(
    dto: UpkeyGetUserMePasswordDto,
  ): Promise<CommonSingleResponseDto<UpkeyGetUserMePasswordResponseDto>> {
    if (!dto.userId) {
      throw new UnauthorizedException(
        'User authentication is required (Authorization: Bearer or x-api-key header)',
      );
    }

    const { data: user } = await this.getUserUseCase.execute({
      id: dto.userId,
      includeSensitiveFields: true,
    });

    if (!user.omnilockPassword) {
      throw new UnprocessableEntityException(
        'User does not have an Upkey password.',
      );
    }

    return {
      data: {
        password: createHash('md5').update(user.omnilockPassword).digest('hex'),
      },
    };
  }
}
