import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetSpaceListDto } from './get-space-list.dto';
import { GetSpaceListUseCase } from './get-space-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

// In the future add GET block/:blockId/spaces

@ApiTags('Core')
@ApiBearerAuth()
@Controller('spaces')
export class GetSpaceListController {
  constructor(private readonly getSpaceListUseCase: GetSpaceListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getSpaceList(@Query() getSpaceListDto: GetSpaceListDto): Promise<any> {
    return await this.getSpaceListUseCase.execute(getSpaceListDto);
  }
}
