import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetLockActivityListUseCase } from './get-lock-activity-list.use-case';
import { GetLockActivityListDto } from './get-lock-activity-list.dto';



@Controller('lock-activity')
export class GetLockActivityListController {
  constructor(
    private readonly getLockActivityListUseCase: GetLockActivityListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getLockListActivityList(@Query() getLockListActivityDto: GetLockActivityListDto):Promise<any> {
    return this.getLockActivityListUseCase.execute(getLockListActivityDto);
  }
}
