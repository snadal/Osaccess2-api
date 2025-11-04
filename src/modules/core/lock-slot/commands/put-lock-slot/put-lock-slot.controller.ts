import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutLockSlotDto } from 'src/modules/core/lock-slot/commands/put-lock-slot/put-lock-slot.dto';
import { PutLockSlotUseCase } from 'src/modules/core/lock-slot/commands/put-lock-slot/put-lock-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class PutLockSlotController {
  constructor(private readonly putLockSlotUseCase: PutLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/lock-slots/:id')
  async putLockSlotById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putLockSlotDto: PutLockSlotDto,
  ): Promise<any> {
    putLockSlotDto.id = id;
    return await this.putLockSlotUseCase.execute(putLockSlotDto);
  }
}
