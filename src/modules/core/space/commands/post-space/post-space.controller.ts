import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostSpaceDto } from 'src/modules/core/space/commands/post-space/post-space.dto';
import { PostSpaceUseCase } from 'src/modules/core/space/commands/post-space/post-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class PostSpaceController {
  constructor(private readonly postSpaceUseCase: PostSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/spaces')
  async postSpace(@Body() postSpaceDto: PostSpaceDto): Promise<any> {
    return await this.postSpaceUseCase.execute(postSpaceDto);
  }
}
