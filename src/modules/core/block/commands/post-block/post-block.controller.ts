import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostBlockDto } from './post-block.dto';
import { PostBlockUseCase } from './post-block.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Blocks')
@Controller()
export class PostBlockController {
  constructor(private readonly postBlockUseCase: PostBlockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('blocks')
  async postBlock(@Body() postBlockDto: PostBlockDto): Promise<any> {
    return await this.postBlockUseCase.execute(postBlockDto);
  }
}
