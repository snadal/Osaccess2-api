import { Body, Controller, Post } from '@nestjs/common';
import { PostZoneUseCase } from './post-zone.use-case';
import { PostZoneDto } from './post-zone.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@SwaggerDecorator('Core - Zones')
@Controller()
export class PostZoneController {
  constructor(private readonly postZoneUseCase: PostZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/zones')
  async postZone(@Body() postZoneDto: PostZoneDto) {
    return this.postZoneUseCase.execute(postZoneDto);
  }
}
