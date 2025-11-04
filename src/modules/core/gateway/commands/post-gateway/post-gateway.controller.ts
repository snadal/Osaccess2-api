import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostGatewayDto } from 'src/modules/core/gateway/commands/post-gateway/post-gateway.dto';
import { PostGatewayUseCase } from 'src/modules/core/gateway/commands/post-gateway/post-gateway.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class PostGatewayController {
  constructor(private readonly postGatewayUseCase: PostGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/gateways')
  async postGateway(@Body() postGatewayDto: PostGatewayDto): Promise<any> {
    return await this.postGatewayUseCase.execute(postGatewayDto);
  }
}
