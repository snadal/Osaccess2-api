import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetSubSpaceListDto } from './get-sub-space-list.dto';
import { GetSubSpaceListUseCase } from './get-sub-space-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

// In the future add GET Subspaces/:SubspaceId/sub-Subspaces

@ApiTags('Core')
@ApiBearerAuth()
@Controller('sub-spaces')
export class GetSubSpaceListController {
  constructor(
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getSubSpaceList(
    @Query() getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<any> {
    return await this.getSubSpaceListUseCase.execute(getSubSpaceListDto);
  }
}
