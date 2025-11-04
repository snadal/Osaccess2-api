import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { PostOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/post-omnilock-password/post-omnilock-password.dto';
import { PostOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/post-omnilock-password/post-omnilock-password.use-case';

import { PostOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class PostOmnilockPasswordController {
  constructor(
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/integrations/omnilock/password')
  async postOmnilockPassword(
    @Body() postOmnilockPasswordDto: PostOmnilockPasswordDto,
  ): Promise<{ data: PostOmnilockPasswordResponseData }> {
    return await this.postOmnilockPasswordUseCase.execute(
      postOmnilockPasswordDto,
    );
  }
}
