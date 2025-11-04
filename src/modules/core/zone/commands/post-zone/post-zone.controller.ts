import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostZoneDto } from 'src/modules/core/zone/commands/post-zone/post-zone.dto';
import { PostZoneUseCase } from 'src/modules/core/zone/commands/post-zone/post-zone.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Zones')
@Controller()
export class PostZoneController {
  constructor(private readonly postZoneUseCase: PostZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/zones')
  async postZone(@Body() postZoneDto: PostZoneDto): Promise<any> {
    return this.postZoneUseCase.execute(postZoneDto);
  }
}
