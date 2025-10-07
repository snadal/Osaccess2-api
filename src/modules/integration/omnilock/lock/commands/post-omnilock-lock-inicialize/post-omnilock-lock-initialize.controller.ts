import { Body, Controller, Post } from '@nestjs/common';
import { PostOmnilockLockInitializeDto } from './post-omnilock-lock-initialize.dto';
import { PostOmnilockLockInitializeUseCase } from './post-omnilock-lock-initialize.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PostOmnilockLockInitializeController {
  constructor(
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/integrations/omnilock/lock/initialize')
  async postOmnilockLockInitialize(
    @Body() postOmnilockLockInitializeDto: PostOmnilockLockInitializeDto,
  ): Promise<any> {
    return await this.postOmnilockLockInitializeUseCase.execute(
      postOmnilockLockInitializeDto,
    );
  }
}
