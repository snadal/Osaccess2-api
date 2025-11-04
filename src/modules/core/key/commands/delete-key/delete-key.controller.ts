import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteKeyUseCase } from 'src/modules/core/key/commands/delete-key/delete-key.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Keys')
@Controller()
export class DeleteKeyController {
  constructor(private readonly deleteKeyUseCase: DeleteKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/keys/:id')
  async deleteKey(@Param('id') id: string): Promise<{ message: string }> {
    const deleteKeyDto = { id: parseInt(id) };
    return await this.deleteKeyUseCase.execute(deleteKeyDto);
  }
}
