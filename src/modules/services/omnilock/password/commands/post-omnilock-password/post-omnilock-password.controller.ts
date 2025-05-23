import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostOmnilockPasswordDto } from './post-omnilock-password.dto';
import { PostOmnilockPasswordUseCase } from './post-omnilock-password.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/password')
export class PostOmnilockPasswordController {
  constructor(
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postOmnilockPassword(
    @Body() postOmnilockPasswordDto: PostOmnilockPasswordDto,
  ): Promise<any> {
    return await this.postOmnilockPasswordUseCase.execute(
      postOmnilockPasswordDto,
    );
  }
}
