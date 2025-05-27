import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostLockDto } from './post-lock.dto';
import { PostLockUseCase } from './post-lock.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PostLockController {
  constructor(private readonly postLockUseCase: PostLockUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post('locks')
  async postLock(@Body() postLockDto: PostLockDto): Promise<any> {
    return await this.postLockUseCase.execute(postLockDto);
  }
}
