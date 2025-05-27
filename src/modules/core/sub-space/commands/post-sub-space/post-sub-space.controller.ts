import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostSubSpaceDto } from './post-sub-space.dto';
import { PostSubSpaceUseCase } from './post-sub-space.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * POST spaces/:spaceId/sub-spaces
 */

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class PostSubSpaceController {
  constructor(private readonly postSubSpaceUseCase: PostSubSpaceUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post('sub-spaces')
  async postSubSpace(@Body() postSubSpaceDto: PostSubSpaceDto): Promise<any> {
    return await this.postSubSpaceUseCase.execute(postSubSpaceDto);
  }
}
