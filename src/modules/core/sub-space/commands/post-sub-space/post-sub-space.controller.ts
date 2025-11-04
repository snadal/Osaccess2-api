import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostSubSpaceDto } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.dto';
import { PostSubSpaceUseCase } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

/**
 * Future mixed endpoint routes:
 * POST spaces/:spaceId/sub-spaces
 */

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class PostSubSpaceController {
  constructor(private readonly postSubSpaceUseCase: PostSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/sub-spaces')
  async postSubSpace(@Body() postSubSpaceDto: PostSubSpaceDto): Promise<any> {
    return await this.postSubSpaceUseCase.execute(postSubSpaceDto);
  }
}
