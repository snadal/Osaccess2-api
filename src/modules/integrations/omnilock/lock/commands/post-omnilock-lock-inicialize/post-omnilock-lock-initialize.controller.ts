import { Body, Controller, Post, Version } from '@nestjs/common';
import { PostOmnilockLockInitializeDto } from 'src/modules/integrations/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.dto';
import { PostOmnilockLockInitializeUseCase } from 'src/modules/integrations/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostOmnilockLockInitializeResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PostOmnilockLockInitializeController {
  constructor(
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
  ) {}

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
