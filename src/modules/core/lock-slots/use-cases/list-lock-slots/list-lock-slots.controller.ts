import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { ListLockSlotsDto } from './list-lock-slots.dto';
import { ListLockSlotsUseCase } from './list-lock-slots.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class ListLockSlotsController {
  constructor(private readonly listLockSlotsUseCase: ListLockSlotsUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('lock-slots')
  @Version('1')
  @ApiOperation({
    summary: 'List lock slots',
  })
  async listLockSlots(
    @Query() listLockSlotsDto: ListLockSlotsDto,
  ): Promise<CommonListResponseDto<LockSlot>> {
    return await this.listLockSlotsUseCase.execute(listLockSlotsDto);
  }
}
