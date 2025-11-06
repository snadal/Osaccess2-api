import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PostFloorDto } from 'src/modules/core/floor/commands/post-floor/post-floor.dto';
import { PostFloorUseCase } from 'src/modules/core/floor/commands/post-floor/post-floor.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Floors')
@Controller()
export class PostFloorController {
  constructor(private readonly postFloorUseCase: PostFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/floors')
  async postFloor(@Body() postFloorDto: PostFloorDto): Promise<any> {
    return this.postFloorUseCase.execute(postFloorDto);
  }
}
