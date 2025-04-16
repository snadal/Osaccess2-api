import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostSubSpaceDto } from './post-sub-space.dto';
import { PostSubSpaceUseCase } from './post-sub-space.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

// In future change to POST /spaces/:spaceId/sub-spaces

@ApiTags('Core - SubSpaces')
@Controller('sub-spaces')
export class PostSubSpaceController {
  constructor(private readonly postSubSpaceUseCase: PostSubSpaceUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postSubSpace(@Body() postSubSpaceDto: PostSubSpaceDto): Promise<any> {
    return await this.postSubSpaceUseCase.execute(postSubSpaceDto);
  }
}
