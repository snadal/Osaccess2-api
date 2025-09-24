import { Controller, Post, Body } from '@nestjs/common';
import { PostUserUseCase } from './post-user.use-case';
import { PostUserDto } from './post-user.dto';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiKey } from 'src/modules/extension/auth/decorators/api-key.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
