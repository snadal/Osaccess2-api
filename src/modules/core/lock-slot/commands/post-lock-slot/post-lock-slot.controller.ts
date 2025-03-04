import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostLockSlotDto } from './post-lock-slot.dto';
import { PostLockSlotUseCase } from './post-lock-slot.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

// In the future to POST /sub-spaces/{subSpaceId}/lock-slots

@Controller('lock-slots')
export class PostLockSlotController {
  constructor(private readonly postLockSlotUseCase: PostLockSlotUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postLockSlot(@Body() postLockSlotDto: PostLockSlotDto): Promise<any> {
    return await this.postLockSlotUseCase.execute(postLockSlotDto);
  }
}
