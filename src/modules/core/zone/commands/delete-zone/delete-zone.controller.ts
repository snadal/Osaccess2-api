import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteZoneUseCase } from 'src/modules/core/zone/commands/delete-zone/delete-zone.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Zones')
@Controller()
export class DeleteZoneController {
  constructor(private readonly deleteZoneUseCase: DeleteZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/zones/:id')
  async deleteZone(@Param('id') id: string): Promise<{ message: string }> {
    const deleteZoneDto = { id: parseInt(id) };
    return await this.deleteZoneUseCase.execute(deleteZoneDto);
  }
}
