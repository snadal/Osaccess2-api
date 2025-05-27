import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetLockSlotListDto } from './get-lock-slot-list.dto';
import { GetLockSlotListUseCase } from './get-lock-slot-list.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET sub-space/:subSpaceId/lock-slots
 */

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class GetLockSlotListController {
  constructor(
    private readonly getLockSlotListUseCase: GetLockSlotListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('lock-slots')
  async getLockSlotList(@Query() getLockSlotListDto: GetLockSlotListDto) {
    return this.getLockSlotListUseCase.execute(getLockSlotListDto);
  }
}
