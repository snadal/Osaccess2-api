import { Controller, Post, Body } from '@nestjs/common';
import { PostGatewayDto } from './post-gateway.dto';
import { PostGatewayUseCase } from './post-gateway.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Gateway } from '../../entities/gateway.entity';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class PostGatewayController {
  constructor(private readonly postGatewayUseCase: PostGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/gateways')
  async postGateway(@Body() postGatewayDto: PostGatewayDto): Promise<Gateway> {
    return await this.postGatewayUseCase.execute(postGatewayDto);
  }
}
