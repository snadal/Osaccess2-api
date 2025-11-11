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
import { PutLockSlotDto } from './put-lock-slot.dto';
import { PutLockSlotUseCase } from './put-lock-slot.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class PutLockSlotController {
  constructor(private readonly putLockSlotUseCase: PutLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('lock-slots/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update lock slot by id',
  })
  @HttpCode(HttpStatus.OK)
  async putLockSlotById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putLockSlotDto: PutLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    putLockSlotDto.id = id;
    return await this.putLockSlotUseCase.execute(putLockSlotDto);
  }
}
