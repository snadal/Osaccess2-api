import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostGatewaySlotDto } from 'src/modules/core/gateway-slot/commands/post-gateway-slot/post-gateway-slot.dto';
import { PostGatewaySlotUseCase } from 'src/modules/core/gateway-slot/commands/post-gateway-slot/post-gateway-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class PostGatewaySlotController {
  constructor(
    private readonly postGatewaySlotUseCase: PostGatewaySlotUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/gateway-slots')
  async postGatewaySlot(
    @Body() postGatewaySlotDto: PostGatewaySlotDto,
  ): Promise<any> {
    return await this.postGatewaySlotUseCase.execute(postGatewaySlotDto);
  }
}
