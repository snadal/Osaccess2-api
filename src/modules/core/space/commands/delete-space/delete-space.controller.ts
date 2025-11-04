import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteSpaceUseCase } from 'src/modules/core/space/commands/delete-space/delete-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class DeleteSpaceController {
  constructor(private readonly deleteSpaceUseCase: DeleteSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/spaces/:id')
  async deleteSpace(@Param('id') id: string): Promise<{ message: string }> {
    const deleteSpaceDto = { id: parseInt(id) };
    return await this.deleteSpaceUseCase.execute(deleteSpaceDto);
  }
}
