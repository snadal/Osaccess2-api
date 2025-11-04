import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteFloorUseCase } from 'src/modules/core/floor/commands/delete-floor/delete-floor.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Floors')
@Controller()
export class DeleteFloorController {
  constructor(private readonly deleteFloorUseCase: DeleteFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/floors/:id')
  async deleteFloor(@Param('id') id: string): Promise<{ message: string }> {
    const deleteFloorDto = { id: Number(id) };
    return await this.deleteFloorUseCase.execute(deleteFloorDto);
  }
}
