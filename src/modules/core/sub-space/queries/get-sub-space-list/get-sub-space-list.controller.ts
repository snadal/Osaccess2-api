import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetSubSpaceListDto } from './get-sub-space-list.dto';
import { GetSubSpaceListUseCase } from './get-sub-space-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

// In the future add GET Subspaces/:SubspaceId/sub-Subspaces

@ApiTags('Core - SubSpaces')
@Controller()
export class GetSubSpaceListController {
  constructor(
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('spaces/:id/sub-spaces')
  async getSubSpaceListBySpace(
    @Param('id') spaceId: number,
    @Query() getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<any> {
    getSubSpaceListDto.spaceIds = [spaceId];
    return await this.getSubSpaceListUseCase.execute(getSubSpaceListDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sub-spaces')
  async getSubSpaceList(
    @Query() getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<any> {
    return await this.getSubSpaceListUseCase.execute(getSubSpaceListDto);
  }
}
