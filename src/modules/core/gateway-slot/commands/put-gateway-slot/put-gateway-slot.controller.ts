import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutGatewaySlotDto } from 'src/modules/core/gateway-slot/commands/put-gateway-slot/put-gateway-slot.dto';
import { PutGatewaySlotUseCase } from 'src/modules/core/gateway-slot/commands/put-gateway-slot/put-gateway-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class PutGatewaySlotController {
  constructor(private readonly putGatewaySlotUseCase: PutGatewaySlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/gateway-slots/:id')
  async putGatewaySlotById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putGatewaySlotDto: PutGatewaySlotDto,
  ): Promise<any> {
    putGatewaySlotDto.id = id;
    return await this.putGatewaySlotUseCase.execute(putGatewaySlotDto);
  }
}
