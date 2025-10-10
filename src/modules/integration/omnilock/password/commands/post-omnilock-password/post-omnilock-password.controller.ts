import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { PostOmnilockPasswordDto } from 'src/modules/integration/omnilock/password/commands/post-omnilock-password/post-omnilock-password.dto';
import { PostOmnilockPasswordUseCase } from 'src/modules/integration/omnilock/password/commands/post-omnilock-password/post-omnilock-password.use-case';

@SwaggerDecorator('Services - Omnilock - Password')
@Controller()
export class PostOmnilockPasswordController {
  constructor(
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/services/omnilock/password')
  async postOmnilockPassword(
    @Body() postOmnilockPasswordDto: PostOmnilockPasswordDto,
  ): Promise<any> {
    return await this.postOmnilockPasswordUseCase.execute(
      postOmnilockPasswordDto,
    );
  }
}
