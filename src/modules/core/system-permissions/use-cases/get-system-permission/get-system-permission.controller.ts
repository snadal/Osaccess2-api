import { Controller, Get, Query, UseGuards, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SystemPermission } from '../../entities/system-permission.entity';
import { GetSystemPermissionDto } from './get-system-permission.dto';
import { GetSystemPermissionUseCase } from './get-system-permission.use-case';

@SwaggerDecorator('Core - System Permissions')
@Controller()
@UseGuards(RightGuard)
export class GetSystemPermissionController {
  constructor(
    private readonly getSystemPermissionUseCase: GetSystemPermissionUseCase,
  ) {}

  @Right('system-permissions.list')
  @Get('system-permissions')
  @Version('1')
  @ApiOperation({ summary: 'Get system permission' })
  async getSystemPermission(
    @Query() getSystemPermissionDto: GetSystemPermissionDto,
  ): Promise<CommonSingleResponseDto<SystemPermission>> {
    return this.getSystemPermissionUseCase.execute(getSystemPermissionDto);
  }
}

