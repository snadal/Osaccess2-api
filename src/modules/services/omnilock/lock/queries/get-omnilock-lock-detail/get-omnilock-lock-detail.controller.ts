import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';
import { GetOmnilockLockDetailDto } from './get-omnilock-lock-detail.dto';
import { GetOmnilockLockDetailUseCase } from './get-omnilock-lock-detail.use-case';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/lock/detail')
export class GetOmnilockLockDetailController {
  constructor(
    private readonly getOmnilockLockUseCase: GetOmnilockLockDetailUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getLockDetail(
    @Query() getOmnilockLockDto: GetOmnilockLockDetailDto,
  ): Promise<any> {
    return this.getOmnilockLockUseCase.execute(getOmnilockLockDto);
  }
}
