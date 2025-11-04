import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteSubSpaceUseCase } from 'src/modules/core/sub-space/commands/delete-sub-space/delete-sub-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class DeleteSubSpaceController {
  constructor(private readonly deleteSubSpaceUseCase: DeleteSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/sub-spaces/:id')
  async deleteSubSpace(@Param('id') id: string): Promise<{ message: string }> {
    const deleteSubSpaceDto = { id: parseInt(id) };
    return await this.deleteSubSpaceUseCase.execute(deleteSubSpaceDto);
  }
}
