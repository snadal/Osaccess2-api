import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostOmnilockPasswordDto } from './post-omnilock-password.dto';
import { PostOmnilockPasswordUseCase } from './post-omnilock-password.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/password')
export class PostOmnilockPasswordController {
  constructor(
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Post()
  async postOmnilockPassword(
    @Body() postOmnilockPasswordDto: PostOmnilockPasswordDto,
  ): Promise<any> {
    return await this.postOmnilockPasswordUseCase.execute(
      postOmnilockPasswordDto,
    );
  }
}
