import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { GetPermissionListUseCase } from './get-permission-list.use-case';
import { GetPermissionListDto } from './get-permission-list.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

@Controller('permissions')
export class GetPermissionListController {
  constructor(
    private readonly getPermissionListUseCase: GetPermissionListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getPermissionList(@Query() getPermissionListDto: GetPermissionListDto) {
    return await this.getPermissionListUseCase.execute(getPermissionListDto);
  }
}
