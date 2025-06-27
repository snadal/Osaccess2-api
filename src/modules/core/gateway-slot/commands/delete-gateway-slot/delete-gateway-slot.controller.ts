import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteGatewaySlotDto } from './delete-gateway-slot.dto';
import { DeleteGatewaySlotUseCase } from './delete-gateway-slot.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class DeleteGatewaySlotController {
  constructor(
    private readonly deleteGatewaySlotUseCase: DeleteGatewaySlotUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('gateway-slots/:id')
  async deleteGatewaySlot(
    @Param('id') id: number,
    @Body() deleteGatewaySlotDto: DeleteGatewaySlotDto,
  ): Promise<{ message: string }> {
    deleteGatewaySlotDto.id = id;
    return await this.deleteGatewaySlotUseCase.execute(deleteGatewaySlotDto);
  }
}
