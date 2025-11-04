import { Controller, Post, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

import { PostOmnilockUserRegisterResponseData } from '../../../common/omnilock-build-response';
import { PostOmnilockUserRegisterDto } from './post-omnilock-user-register.dto';
import { PostOmnilockUserRegisterUseCase } from './post-omnilock-user-register.use-case';

@SwaggerDecorator('Integrations - Omnilock - User')
@Controller()
export class PostOmnilockUserRegisterController {
  constructor(
    private readonly postOmnilockUserRegisterUseCase: PostOmnilockUserRegisterUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/integrations/omnilock/user/register')
  async postOmnilockUserRegister(
    @Query() queryDto: PostOmnilockUserRegisterDto,
  ): Promise<{ data: PostOmnilockUserRegisterResponseData }> {
    return this.postOmnilockUserRegisterUseCase.execute(queryDto);
  }
}
