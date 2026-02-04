import { Body, Controller, Post, Version } from '@nestjs/common';
import { PostOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/post-omnilock-password/post-omnilock-password.dto';
import { PostOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/post-omnilock-password/post-omnilock-password.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class PostOmnilockPasswordController {
  constructor(
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  @Post('integrations/omnilock/password')
  @Version('1')
  async postOmnilockPassword(
    @Body() postOmnilockPasswordDto: PostOmnilockPasswordDto,
  ): Promise<{ data: PostOmnilockPasswordResponseData }> {
    return await this.postOmnilockPasswordUseCase.execute(
      postOmnilockPasswordDto,
    );
  }
}
