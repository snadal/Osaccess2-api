import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';

import { GetPermissionUseCase } from './get-permission-list.use-case';
import { GetPermissionDto } from './get-permission-list.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

@Controller('permissions')
export class GetPermissionController {
  constructor(private readonly getPermissionUseCase: GetPermissionUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getPermissionList(@Query() getPermissionDto: GetPermissionDto) {
    return await this.getPermissionUseCase.execute(getPermissionDto);
  }
}
