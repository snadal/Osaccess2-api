import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteLockSlotUseCase } from 'src/modules/core/lock-slot/commands/delete-lock-slot/delete-lock-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class DeleteLockSlotController {
  constructor(private readonly deleteLockSlotUseCase: DeleteLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/lock-slots/:id')
  async deleteLockSlot(@Param('id') id: string): Promise<{ message: string }> {
    const deleteLockSlotDto = { id: parseInt(id) };
    return await this.deleteLockSlotUseCase.execute(deleteLockSlotDto);
  }
}
