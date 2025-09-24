import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteGatewaySlotDto } from './delete-gateway-slot.dto';
import { DeleteGatewaySlotUseCase } from './delete-gateway-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class DeleteGatewaySlotController {
  constructor(
    private readonly deleteGatewaySlotUseCase: DeleteGatewaySlotUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/gateway-slots/:id')
  async deleteGatewaySlot(
    @Param('id') id: string,
    @Body() deleteGatewaySlotDto: DeleteGatewaySlotDto,
  ): Promise<{ message: string }> {
    deleteGatewaySlotDto.id = parseInt(id);
    return await this.deleteGatewaySlotUseCase.execute(deleteGatewaySlotDto);
  }
}
