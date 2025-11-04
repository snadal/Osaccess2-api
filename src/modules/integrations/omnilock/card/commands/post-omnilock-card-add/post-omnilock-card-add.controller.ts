import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { PostOmnilockCardDto } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.dto';
import { PostOmnilockCardUseCase } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.use-case';

import { PostOmnilockCardAddResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class PostOmnilockCardController {
  constructor(
    private readonly postOmnilockCardUseCase: PostOmnilockCardUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/integrations/omnilock/card/add')
  async postOmnilockCard(
    @Body() postOmnilockCardDto: PostOmnilockCardDto,
  ): Promise<{ data: PostOmnilockCardAddResponseData }> {
    return this.postOmnilockCardUseCase.execute(postOmnilockCardDto);
  }
}
