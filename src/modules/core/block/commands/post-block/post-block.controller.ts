import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostBlockDto } from './post-block.dto';
import { PostBlockUseCase } from './post-block.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Blocks')
@Controller()
export class PostBlockController {
  constructor(private readonly postBlockUseCase: PostBlockUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post('blocks')
  async postBlock(@Body() postBlockDto: PostBlockDto): Promise<any> {
    return await this.postBlockUseCase.execute(postBlockDto);
  }
}
