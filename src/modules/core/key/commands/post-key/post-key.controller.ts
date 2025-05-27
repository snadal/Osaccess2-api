import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostKeyDto } from './post-key.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { PostKeyUseCase } from './post-key.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Keys')
@Controller()
export class PostKeyController {
  constructor(private readonly postKeyUseCase: PostKeyUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post('keys')
  async postKey(@Body() postKeyDto: PostKeyDto): Promise<any> {
    return await this.postKeyUseCase.execute(postKeyDto);
  }
}
