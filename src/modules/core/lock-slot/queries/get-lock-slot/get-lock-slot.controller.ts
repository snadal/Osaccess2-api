import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetLockSlotDto } from './get-lock-slot.dto';
import { GetLockSlotUseCase } from './get-lock-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class GetLockSlotController {
  constructor(private readonly getLockSlotUseCase: GetLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/lock-slots/:id')
  async getLockSlotById(
    @Param('id') id: number,
    @Query() getLockSlotDto: GetLockSlotDto,
  ): Promise<any> {
    getLockSlotDto.id = id;
    return await this.getLockSlotUseCase.execute(getLockSlotDto);
  }
}
