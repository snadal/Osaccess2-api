import { Controller, Post, Body } from '@nestjs/common';
import { PostGatewaySlotDto } from './post-gateway-slot.dto';
import { PostGatewaySlotUseCase } from './post-gateway-slot.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GatewaySlot } from '../../entities/gateway-slot.entity';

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
  ): Promise<GatewaySlot> {
    return await this.postGatewaySlotUseCase.execute(postGatewaySlotDto);
  }
}
