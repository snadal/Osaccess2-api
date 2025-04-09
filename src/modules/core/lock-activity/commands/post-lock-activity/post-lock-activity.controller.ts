import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostLockActivityDto } from './post-lock-activity.dto';
import { PostLockActivityUseCase } from './post-lock-activity.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - LockActivity')
@Controller('lock-activity')
export class PostLockActivityController {
  constructor(
    private readonly postLockActivityUseCase: PostLockActivityUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postLockActivity(
    @Body() postLockActivityDto: PostLockActivityDto,
  ): Promise<any> {
    return await this.postLockActivityUseCase.execute(postLockActivityDto);
  }
}
