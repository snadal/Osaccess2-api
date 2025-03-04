import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { PostKeyDto } from './post-key.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { PostKeyUseCase } from './post-method-task.use-case';

@Controller('key')
export class PostKeyController {
  constructor(private readonly postKeyUseCase: PostKeyUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postKey(@Body() postKeyDto: PostKeyDto): Promise<any> {
    return await this.postKeyUseCase.execute(postKeyDto);
  }
}
