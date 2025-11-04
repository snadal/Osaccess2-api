import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteGatewayUseCase } from 'src/modules/core/gateway/commands/delete-gateway/delete-gateway.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class DeleteGatewayController {
  constructor(private readonly deleteGatewayUseCase: DeleteGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/gateways/:id')
  async deleteGateway(@Param('id') id: number): Promise<{ message: string }> {
    const deleteGatewayDto = { id };
    return await this.deleteGatewayUseCase.execute(deleteGatewayDto);
  }
}
