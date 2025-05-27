import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostLockSlotDto } from './post-lock-slot.dto';
import { PostLockSlotUseCase } from './post-lock-slot.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * POST sub-spaces/:subSpaceId/lock-slots
 */

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class PostLockSlotController {
  constructor(private readonly postLockSlotUseCase: PostLockSlotUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post('lock-slots')
  async postLockSlot(@Body() postLockSlotDto: PostLockSlotDto): Promise<any> {
    return await this.postLockSlotUseCase.execute(postLockSlotDto);
  }
}
