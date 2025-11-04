import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostUserDto } from 'src/modules/core/user/commands/post-user/post-user.dto';
import { PostUserUseCase } from 'src/modules/core/user/commands/post-user/post-user.use-case';
import { ApiKey } from 'src/modules/extension/auth/decorators/api-key.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Users')
@Controller()
export class PostUserController {
  constructor(private readonly postUserUseCase: PostUserUseCase) {}

  @ApiKey()
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/users')
  async postUser(@Body() postUserDto: PostUserDto): Promise<any> {
    return this.postUserUseCase.execute(postUserDto);
  }
}
