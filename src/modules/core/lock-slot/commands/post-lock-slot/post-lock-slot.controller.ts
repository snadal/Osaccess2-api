import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { PostLockSlotDto } from './post-lock-slot.dto';
import { PostLockSlotUseCase } from './post-lock-slot.use-case';

/**
 * Future mixed endpoint routes:
 * POST sub-spaces/:subSpaceId/lock-slots
 */

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class PostLockSlotController {
  constructor(private readonly postLockSlotUseCase: PostLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('lock-slots')
  @Version('1')
  @ApiOperation({
    summary: 'Create lock slot',
  })
  async postLockSlot(
    @Body() postLockSlotDto: PostLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    return await this.postLockSlotUseCase.execute(postLockSlotDto);
  }
}
