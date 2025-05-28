import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetLockSlotDto } from './get-lock-slot.dto';
import { GetLockSlotUseCase } from './get-lock-slot.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - LockSlots')
@Controller()
export class GetLockSlotController {
  constructor(private readonly getLockSlotUseCase: GetLockSlotUseCase) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Get('lock-slots/:id')
  async getLockSlotById(
    @Param('id') id: number,
    @Query() getLockSlotDto: GetLockSlotDto,
  ): Promise<any> {
    getLockSlotDto.id = id;
    return await this.getLockSlotUseCase.execute(getLockSlotDto);
  }
}
