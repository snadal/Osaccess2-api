import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteLockUseCase } from 'src/modules/core/lock/commands/delete-lock/delete-lock.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Locks')
@Controller()
export class DeleteLockController {
  constructor(private readonly deleteLockUseCase: DeleteLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/locks/:id')
  async deleteLock(@Param('id') id: string): Promise<{ message: string }> {
    const deleteLockDto = { id: parseInt(id) };
    return await this.deleteLockUseCase.execute(deleteLockDto);
  }
}
