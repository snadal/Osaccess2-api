import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetOmnilockLockDateUseCase } from './get-omnilock-lock-date.use-case';
import { GetOmnilockLockDateDto } from './get-omnilock-lock-date.dto';

@ApiTags('Service - Omnilock')
@Controller('services/omnilock/lock/date')
export class GetOmnilockLockDateController {
  constructor(
    private readonly getOmnilockLockDateUseCase: GetOmnilockLockDateUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getOmnilockLockDate(
    @Query()
    getOmnilockLockDateDto: GetOmnilockLockDateDto,
  ): Promise<any> {
    return await this.getOmnilockLockDateUseCase.execute(
      getOmnilockLockDateDto,
    );
  }
}
