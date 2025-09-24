import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutGatewaySlotUseCase } from './put-gateway-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutGatewaySlotDto } from './put-gateway-slot.dto';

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
