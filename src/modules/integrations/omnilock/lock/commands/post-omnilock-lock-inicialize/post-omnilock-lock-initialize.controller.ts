import { Body, Controller, Post, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PostOmnilockLockInitializeDto } from 'src/modules/integrations/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.dto';
import { PostOmnilockLockInitializeUseCase } from 'src/modules/integrations/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostOmnilockLockInitializeResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PostOmnilockLockInitializeController {
  constructor(
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('integrations/omnilock/lock/initialize')
  @Version('1')
  async postOmnilockLockInitialize(
    @Body() postOmnilockLockInitializeDto: PostOmnilockLockInitializeDto,
  ): Promise<{ data: PostOmnilockLockInitializeResponseData }> {
    return await this.postOmnilockLockInitializeUseCase.execute(
      postOmnilockLockInitializeDto,
    );
  }
}
