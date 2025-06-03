import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetOmnilockCardListUseCase } from './get-omnilock-card-list.use-case';
import { GetOmnilockCardListDto } from './get-omnilock-card-list.dto';

@ApiTags('service - Omnilock')
@Controller('services/omnilock/card/list')
export class GetOmnilockCardListController {
  constructor(
    private readonly getOmnilockCardListUseCase: GetOmnilockCardListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getCardList(
    @Query() getOmnilockCardListDto: GetOmnilockCardListDto,
  ): Promise<any> {
    return this.getOmnilockCardListUseCase.execute(getOmnilockCardListDto);
  }
}
