import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { ListLockSlotsDto } from './list-lock-slots.dto';
import { ListLockSlotsUseCase } from './list-lock-slots.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class ListLockSlotsController {
  constructor(private readonly listLockSlotsUseCase: ListLockSlotsUseCase) {}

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
