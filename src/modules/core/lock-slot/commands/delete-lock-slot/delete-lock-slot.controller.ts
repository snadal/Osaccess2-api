import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteLockSlotDto } from './delete-lock-slot.dto';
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
  async deleteLockSlot(
    @Param('id') id: string,
    @Body() deleteLockSlotDto: DeleteLockSlotDto,
  ): Promise<{ message: string }> {
    deleteLockSlotDto.id = parseInt(id);
    return await this.deleteLockSlotUseCase.execute(deleteLockSlotDto);
  }
}
