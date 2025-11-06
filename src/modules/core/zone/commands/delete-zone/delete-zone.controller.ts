import { Controller, Delete, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { DeleteZoneUseCase } from 'src/modules/core/zone/commands/delete-zone/delete-zone.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Zones')
@Controller()
export class DeleteZoneController {
  constructor(private readonly deleteZoneUseCase: DeleteZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('zones/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete zone by id',
  })
  async deleteZone(@Param('id') id: string): Promise<{ message: string }> {
    const deleteZoneDto = { id: parseInt(id) };
    return await this.deleteZoneUseCase.execute(deleteZoneDto);
  }
}
