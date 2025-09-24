import { Body, Controller, Post } from '@nestjs/common';
import { PostFloorUseCase } from './post-floor.use-case';
import { PostFloorDto } from './post-floor.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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
