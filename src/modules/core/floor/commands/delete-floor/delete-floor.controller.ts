import { Body, Controller, Delete, Param } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteFloorUseCase } from './delete-floor.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { DeleteFloorDto } from './delete-floor.dto';

@SwaggerDecorator('Core - Floors')
@Controller()
export class DeleteFloorController {
  constructor(private readonly deleteFloorUseCase: DeleteFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/floors/:id')
  async deleteFloor(
    @Param('id') id: string,
    @Body() deleteFloorDto: DeleteFloorDto,
  ): Promise<{ message: string }> {
    deleteFloorDto.id = Number(id);
    return await this.deleteFloorUseCase.execute(deleteFloorDto);
  }
}
