import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetLockSlotActivityListDto } from './get-lock-slot-activity-list.dto';
import { GetLockSlotActivityListUseCase } from './get-lock-slot-activity-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

// In the future add GET key/:key/lock-activity
// In the future add GET space/:space/lock-activity

@SwaggerDecorator('Core - LockSlotActivity')
@Controller()
export class GetLockSlotActivityListController {
  constructor(
    private readonly getLockSlotActivityListUseCase: GetLockSlotActivityListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('lock-slot-activity')
  async getLockSlotActivityList(
    @Query() getLockSlotActivityListDto: GetLockSlotActivityListDto,
  ): Promise<any> {
    return await this.getLockSlotActivityListUseCase.execute(
      getLockSlotActivityListDto,
    );
  }
}
