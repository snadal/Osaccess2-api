import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostSpaceDto } from './post-space.dto';
import { PostSpaceUseCase } from './post-space.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class PostSpaceController {
  constructor(private readonly postSpaceUseCase: PostSpaceUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post('spaces')
  async postSpace(@Body() postSpaceDto: PostSpaceDto): Promise<any> {
    return await this.postSpaceUseCase.execute(postSpaceDto);
  }
}
