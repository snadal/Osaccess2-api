import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostLockDto } from './post-lock.dto';
import { PostLockUseCase } from './post-lock.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Locks')
@Controller('locks')
export class PostLockController {
  constructor(private readonly postLockUseCase: PostLockUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postLock(@Body() postLockDto: PostLockDto): Promise<any> {
    return await this.postLockUseCase.execute(postLockDto);
  }
}
