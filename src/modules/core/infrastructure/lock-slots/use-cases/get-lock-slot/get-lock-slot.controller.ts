import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotDto } from './get-lock-slot.dto';
import { GetLockSlotUseCase } from './get-lock-slot.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class GetLockSlotController {
  constructor(private readonly getLockSlotUseCase: GetLockSlotUseCase) {}

  @Get('lock-slots/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock slot by ID',
  })
  async getLockSlotById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getLockSlotDto: GetLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    getLockSlotDto.id = id;
    return await this.getLockSlotUseCase.execute(getLockSlotDto);
  }
}
