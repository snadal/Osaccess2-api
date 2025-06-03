import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostSpaceDto } from './post-space.dto';
import { PostSpaceUseCase } from './post-space.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class PostSpaceController {
  constructor(private readonly postSpaceUseCase: PostSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('spaces')
  async postSpace(@Body() postSpaceDto: PostSpaceDto): Promise<any> {
    return await this.postSpaceUseCase.execute(postSpaceDto);
  }
}
