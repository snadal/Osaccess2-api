import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetBlockListDto } from './get-block-list.dto';
import { GetBlockListUseCase } from './get-block-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Core')
@ApiBearerAuth()
@Controller('blocks')
export class GetBlockListController {
  constructor(private readonly getBlockListUseCase: GetBlockListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getBlockListById(
    @Query() getBlockListDto: GetBlockListDto,
  ): Promise<any> {
    return await this.getBlockListUseCase.execute(getBlockListDto);
  }
}
