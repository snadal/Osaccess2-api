import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostKeyDto } from 'src/modules/core/key/commands/post-key/post-key.dto';
import { PostKeyUseCase } from 'src/modules/core/key/commands/post-key/post-key.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Keys')
@Controller()
export class PostKeyController {
  constructor(private readonly postKeyUseCase: PostKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/keys')
  async postKey(@Body() postKeyDto: PostKeyDto): Promise<any> {
    return await this.postKeyUseCase.execute(postKeyDto);
  }
}
