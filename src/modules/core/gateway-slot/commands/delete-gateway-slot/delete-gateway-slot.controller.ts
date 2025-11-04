import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteGatewaySlotUseCase } from 'src/modules/core/gateway-slot/commands/delete-gateway-slot/delete-gateway-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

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
  ): Promise<{ message: string }> {
    const deleteGatewaySlotDto = { id: parseInt(id) };
    return await this.deleteGatewaySlotUseCase.execute(deleteGatewaySlotDto);
  }
}
