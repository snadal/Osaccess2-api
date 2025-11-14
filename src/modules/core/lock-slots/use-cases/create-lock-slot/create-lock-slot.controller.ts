import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { CreateLockSlotDto } from './create-lock-slot.dto';
import { CreateLockSlotUseCase } from './create-lock-slot.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class CreateLockSlotController {
  constructor(private readonly createLockSlotUseCase: CreateLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('lock-slots')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new lock slot',
  })
  async createLockSlot(
    @Body() createLockSlotDto: CreateLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    return await this.createLockSlotUseCase.execute(createLockSlotDto);
  }
}
