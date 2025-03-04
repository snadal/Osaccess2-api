import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetBlockDto } from './get-block.dto';
import { GetBlockUseCase } from './get-block.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Core')
@ApiBearerAuth()
@Controller('blocks')
export class GetBlockController {
  constructor(private readonly getBlockUseCase: GetBlockUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('zones/:index')
  async getZoneBlockByIndex(
    @Param('index') index: number,
    @Query() getBlockDto: GetBlockDto,
  ): Promise<any> {
    getBlockDto.index = index;
    getBlockDto.type = BLOCK_ENTITY_TYPE_ENUM.ZONE;
    return await this.getBlockUseCase.execute(getBlockDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('floors/:index')
  async getFloorBlockByIndex(
    @Param('index') index: number,
    @Query() getBlockDto: GetBlockDto,
  ): Promise<any> {
    getBlockDto.index = index;
    getBlockDto.type = BLOCK_ENTITY_TYPE_ENUM.FLOOR;
    return await this.getBlockUseCase.execute(getBlockDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getBlockById(
    @Param('id') id: number,
    @Query() getBlockDto: GetBlockDto,
  ): Promise<any> {
    getBlockDto.id = id;
    return await this.getBlockUseCase.execute(getBlockDto);
  }
}
