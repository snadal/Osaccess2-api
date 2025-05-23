import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetOmnilockLockListDto } from './get-omnilock-lock-list.dto';
import { GetOmnilockLockListUseCase } from './get-omnilock-lock-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/lock/list')
export class GetOmnilockLockListController {
  constructor(
    private readonly getOmnilockLockListUseCase: GetOmnilockLockListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getLockList(
    @Query() getOmnilockLockListDto: GetOmnilockLockListDto,
  ): Promise<any> {
    return this.getOmnilockLockListUseCase.execute(getOmnilockLockListDto);
  }
}
