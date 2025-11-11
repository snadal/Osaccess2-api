import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Lock } from '../../entities/lock.entity';
import { PostLockDto } from './post-lock.dto';
import { PostLockUseCase } from './post-lock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PostLockController {
  constructor(private readonly postLockUseCase: PostLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('locks')
  @Version('1')
  @ApiOperation({
    summary: 'Create lock',
  })
  async postLock(
    @Body() postLockDto: PostLockDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    return await this.postLockUseCase.execute(postLockDto);
  }
}
