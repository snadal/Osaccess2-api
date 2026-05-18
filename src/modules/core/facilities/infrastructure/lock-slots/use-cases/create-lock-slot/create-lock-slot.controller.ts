import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { CreateLockSlotDto } from './create-lock-slot.dto';
import { CreateLockSlotUseCase } from './create-lock-slot.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class CreateLockSlotController {
  constructor(private readonly createLockSlotUseCase: CreateLockSlotUseCase) {}

  @Post('lock-slots')
  @Version('1')
  @RequireRights('facilities.lockSlots.create')
  @ApiOperation({
    summary: 'Create a new lock slot',
  })
  async createLockSlot(
    @Body() createLockSlotDto: CreateLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    return await this.createLockSlotUseCase.execute(createLockSlotDto);
  }
}
