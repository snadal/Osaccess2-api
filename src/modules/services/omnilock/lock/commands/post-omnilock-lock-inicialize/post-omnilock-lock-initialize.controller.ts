import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { PostOmnilockLockInitializeDto } from './post-omnilock-lock-initialize.dto';
import { PostOmnilockLockInitializeUseCase } from './post-omnilock-lock-initialize.use-case';

@ApiTags('service-Omnilock')
@Controller('services/omnilock/lock/initialize')
export class PostOmnilockLockInitializeController {
  constructor(
    private readonly postOmnilockLockInitializeUseCase: PostOmnilockLockInitializeUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postOmnilockLockInitialize(
    @Body() postOmnilockLockInitializeDto: PostOmnilockLockInitializeDto,
  ): Promise<any> {
    return await this.postOmnilockLockInitializeUseCase.execute(
      postOmnilockLockInitializeDto,
    );
  }
}
