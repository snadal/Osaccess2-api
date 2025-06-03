import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostKeyDto } from './post-key.dto';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PostKeyUseCase } from './post-key.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Keys')
@Controller()
export class PostKeyController {
  constructor(private readonly postKeyUseCase: PostKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('keys')
  async postKey(@Body() postKeyDto: PostKeyDto): Promise<any> {
    return await this.postKeyUseCase.execute(postKeyDto);
  }
}
