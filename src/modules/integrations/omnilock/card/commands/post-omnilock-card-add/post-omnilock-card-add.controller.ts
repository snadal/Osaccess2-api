import { Body, Controller, Post, Version } from '@nestjs/common';
import { PostOmnilockCardAddDto } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.dto';
import { PostOmnilockCardAddUseCase } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostOmnilockCardAddResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class PostOmnilockCardAddController {
  constructor(
    private readonly postOmnilockCardAddUseCase: PostOmnilockCardAddUseCase,
  ) {}

  @Post('integrations/omnilock/card/add')
  @Version('1')
  async postOmnilockCardAdd(
    @Body() postOmnilockCardAddDto: PostOmnilockCardAddDto,
  ): Promise<{ data: PostOmnilockCardAddResponseData }> {
    return this.postOmnilockCardAddUseCase.execute(postOmnilockCardAddDto);
  }
}
