import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetSpaceTagListUseCase } from './space-tag-list.user-case';
import { GetSpaceTagListDto } from './space-tag-list.dto';

@Controller()
export class SpaceTagListController {
  constructor(
    private readonly getSpaceTagListUseCase: GetSpaceTagListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('space-tags')
  async getSpaceTagList(@Query() query: GetSpaceTagListDto) {
    return this.getSpaceTagListUseCase.execute(query);
  }
}
