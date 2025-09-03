import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutLockSlotUseCase } from './put-lock-slot.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutLockSlotDto } from './put-lock-slot.dto';
import { LockSlot } from '../../entities/lock-slot.entity';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class PutLockSlotController {
  constructor(private readonly putLockSlotUseCase: PutLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/lock-slots/:id')
  async putLockSlotById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putLockSlotDto: PutLockSlotDto,
  ): Promise<LockSlot> {
    putLockSlotDto.id = id;
    return await this.putLockSlotUseCase.execute(putLockSlotDto);
  }
}
