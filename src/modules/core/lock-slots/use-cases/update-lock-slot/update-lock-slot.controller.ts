import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { UpdateLockSlotDto } from './update-lock-slot.dto';
import { UpdateLockSlotUseCase } from './update-lock-slot.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class UpdateLockSlotController {
  constructor(private readonly updateLockSlotUseCase: UpdateLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('lock-slots/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update lock slot by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateLockSlotById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLockSlotDto: UpdateLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    updateLockSlotDto.id = id;
    return await this.updateLockSlotUseCase.execute(updateLockSlotDto);
  }
}
