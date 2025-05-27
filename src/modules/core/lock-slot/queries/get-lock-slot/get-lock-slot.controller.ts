import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetLockSlotDto } from './get-lock-slot.dto';
import { GetLockSlotUseCase } from './get-lock-slot.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class GetLockSlotController {
  constructor(private readonly getLockSlotUseCase: GetLockSlotUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('lock-slots/:id')
  async getLockSlotById(
    @Param('id') id: number,
    @Query() getLockSlotDto: GetLockSlotDto,
  ): Promise<any> {
    getLockSlotDto.id = id;
    return await this.getLockSlotUseCase.execute(getLockSlotDto);
  }
}
