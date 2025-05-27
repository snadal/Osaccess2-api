import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostLockSlotActivityDto } from './post-lock-slot-activity.dto';
import { PostLockSlotActivityUseCase } from './post-lock-slot-activity.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - LockSlotActivity')
@Controller()
export class PostLockSlotActivityController {
  constructor(
    private readonly postLockSlotActivityUseCase: PostLockSlotActivityUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('lock-slot-activity')
  async postLockSlotActivity(
    @Body() postLockSlotActivityDto: PostLockSlotActivityDto,
  ): Promise<any> {
    return await this.postLockSlotActivityUseCase.execute(
      postLockSlotActivityDto,
    );
  }
}
