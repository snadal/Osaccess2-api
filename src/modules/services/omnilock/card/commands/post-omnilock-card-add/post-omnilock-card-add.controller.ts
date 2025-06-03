import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostOmnilockCardDto } from './post-omnilock-card-add.dto';
import { PostOmnilockCardUseCase } from './post-omnilock-card-add.use-case';

@SwaggerDecorator('Service - Omnilock - Card')
@Controller('services/omnilock/card')
export class PostOmnilockCardController {
  constructor(
    private readonly postOmnilockCardUseCase: PostOmnilockCardUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('add')
  async postOmnilockCard(
    @Body() postOmnilockCardDto: PostOmnilockCardDto,
  ): Promise<any> {
    return this.postOmnilockCardUseCase.execute(postOmnilockCardDto);
  }
}
