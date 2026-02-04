import { Body, Controller, Post, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PostOmnilockCardAddDto } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.dto';
import { PostOmnilockCardAddUseCase } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostOmnilockCardAddResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class PostOmnilockCardAddController {
  constructor(
    private readonly postOmnilockCardAddUseCase: PostOmnilockCardAddUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('integrations/omnilock/card/add')
  @Version('1')
  async postOmnilockCardAdd(
    @Body() postOmnilockCardAddDto: PostOmnilockCardAddDto,
  ): Promise<{ data: PostOmnilockCardAddResponseData }> {
    return this.postOmnilockCardAddUseCase.execute(postOmnilockCardAddDto);
  }
}
