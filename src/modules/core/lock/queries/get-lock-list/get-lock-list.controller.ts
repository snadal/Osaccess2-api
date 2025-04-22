import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

import { GetLockListDto } from './get-lock-list.dto';
import { GetLockUseCase } from '../get-lock/get-lock.use-case';
import { GetLockListUseCase } from './get-lock-list.user-case';

@Controller('locks')
export class GetLockListController {
  constructor(private readonly getLockListUseCase: GetLockListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getLockList(@Query() getLockListDto: GetLockListDto): Promise<any> {
    return await this.getLockListUseCase.execute(getLockListDto);
  }
}
