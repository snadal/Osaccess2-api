import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostLockDto } from 'src/modules/core/lock/commands/post-lock/post-lock.dto';
import { PostLockUseCase } from 'src/modules/core/lock/commands/post-lock/post-lock.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PostLockController {
  constructor(private readonly postLockUseCase: PostLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/locks')
  async postLock(@Body() postLockDto: PostLockDto): Promise<any> {
    return await this.postLockUseCase.execute(postLockDto);
  }
}
