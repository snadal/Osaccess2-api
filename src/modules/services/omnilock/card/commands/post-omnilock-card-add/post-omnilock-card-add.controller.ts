import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { PostOmnilockCardDto } from './post-omnilock-card-add.dto';
import { PostOmnilockCardUseCase } from './post-omnilock-card-add.use-case';

@ApiTags('service - Omnilock')
@Controller('services/omnilock/card')
export class PostOmnilockCardController {
  constructor(
    private readonly postOmnilockCardUseCase: PostOmnilockCardUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('add')
  async postOmnilockCard(
    @Body() postOmnilockCardDto: PostOmnilockCardDto,
  ): Promise<any> {
    return this.postOmnilockCardUseCase.execute(postOmnilockCardDto)

  }
}
