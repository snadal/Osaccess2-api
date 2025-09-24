import { Body, Controller, Delete, Param } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteZoneUseCase } from './delete-zone.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { DeleteZoneDto } from './delete-zone.dto';

@SwaggerDecorator('Core - Zones')
@Controller()
export class DeleteZoneController {
  constructor(private readonly deleteZoneUseCase: DeleteZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/zones/:id')
  async deleteZone(
    @Param('id') id: string,
    @Body() deleteZoneDto: DeleteZoneDto,
  ): Promise<{ message: string }> {
    deleteZoneDto.id = parseInt(id);
    return await this.deleteZoneUseCase.execute(deleteZoneDto);
  }
}
