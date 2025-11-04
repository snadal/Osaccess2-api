import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostLockSlotActivityDto } from 'src/modules/core/lock-slot-activity/commands/post-lock-activity/post-lock-slot-activity.dto';
import { PostLockSlotActivityUseCase } from 'src/modules/core/lock-slot-activity/commands/post-lock-activity/post-lock-slot-activity.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - LockSlotActivity')
@Controller()
export class PostLockSlotActivityController {
  constructor(
    private readonly postLockSlotActivityUseCase: PostLockSlotActivityUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/lock-slot-activity')
  async postLockSlotActivity(
    @Body() postLockSlotActivityDto: PostLockSlotActivityDto,
  ): Promise<any> {
    return await this.postLockSlotActivityUseCase.execute(
      postLockSlotActivityDto,
    );
  }
}
