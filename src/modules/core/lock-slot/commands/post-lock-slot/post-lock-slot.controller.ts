import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostLockSlotDto } from 'src/modules/core/lock-slot/commands/post-lock-slot/post-lock-slot.dto';
import { PostLockSlotUseCase } from 'src/modules/core/lock-slot/commands/post-lock-slot/post-lock-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

/**
 * Future mixed endpoint routes:
 * POST sub-spaces/:subSpaceId/lock-slots
 */

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class PostLockSlotController {
  constructor(private readonly postLockSlotUseCase: PostLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/lock-slots')
  async postLockSlot(@Body() postLockSlotDto: PostLockSlotDto): Promise<any> {
    return await this.postLockSlotUseCase.execute(postLockSlotDto);
  }
}
