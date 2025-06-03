import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostLockDto } from './post-lock.dto';
import { PostLockUseCase } from './post-lock.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PostLockController {
  constructor(private readonly postLockUseCase: PostLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('locks')
  async postLock(@Body() postLockDto: PostLockDto): Promise<any> {
    return await this.postLockUseCase.execute(postLockDto);
  }
}
