import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PostSubSpaceDto } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.dto';
import { PostSubSpaceUseCase } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
