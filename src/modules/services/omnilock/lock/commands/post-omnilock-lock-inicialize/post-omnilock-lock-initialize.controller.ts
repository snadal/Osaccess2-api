import { Body, Controller, Post } from '@nestjs/common';

import { PostOmnilockLockInitializeDto } from './post-omnilock-lock-initialize.dto';
import { PostOmnilockLockInitializeUseCase } from './post-omnilock-lock-initialize.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';

@SwaggerDecorator('service-Omnilock')
@Controller('services/omnilock/lock/initialize')
export class PostOmnilockLockInitializeController {
  constructor(
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post()
  async postOmnilockLockInitialize(
    @Body() postOmnilockLockInitializeDto: PostOmnilockLockInitializeDto,
  ): Promise<any> {
    return await this.postOmnilockLockInitializeUseCase.execute(
      postOmnilockLockInitializeDto,
    );
  }
}
