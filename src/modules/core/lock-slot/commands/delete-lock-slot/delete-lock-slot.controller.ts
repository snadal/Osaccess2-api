import { Controller, Delete, Param } from '@nestjs/common';
import { DeleteLockSlotUseCase } from './delete-lock-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
