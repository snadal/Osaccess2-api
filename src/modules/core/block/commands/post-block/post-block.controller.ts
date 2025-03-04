import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostBlockDto } from './post-block.dto';
import { PostBlockUseCase } from './post-block.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('blocks')
@ApiTags('Core')
@ApiBearerAuth()
export class PostBlockController {
  constructor(private readonly postBlockUseCase: PostBlockUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postBlock(@Body() postBlockDto: PostBlockDto): Promise<any> {
    return await this.postBlockUseCase.execute(postBlockDto);
  }
}
