import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostSpaceDto } from './post-space.dto';
import { PostSpaceUseCase } from './post-space.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Spaces')
@Controller('spaces')
export class PostSpaceController {
  constructor(private readonly postSpaceUseCase: PostSpaceUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postSpace(@Body() postSpaceDto: PostSpaceDto): Promise<any> {
    return await this.postSpaceUseCase.execute(postSpaceDto);
  }
}
