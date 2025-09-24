import { Controller, Post, Body } from '@nestjs/common';
import { PostGatewayDto } from './post-gateway.dto';
import { PostGatewayUseCase } from './post-gateway.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
