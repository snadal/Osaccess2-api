import { Controller, Get, Query, UseGuards, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { SystemPermission } from '../../entities/system-permission.entity';
import { ListSystemPermissionsDto } from './list-system-permissions.dto';
import { ListSystemPermissionsUseCase } from './list-system-permissions.use-case';

@SwaggerDecorator('Core - System Permissions')
@Controller()
@UseGuards(RightGuard)
export class ListSystemPermissionsController {
  constructor(
    private readonly listSystemPermissionsUseCase: ListSystemPermissionsUseCase,
  ) {}

  @Right('system-permissions.list')
  @Get('system-permissions/list')
  @Version('1')
  @ApiOperation({ summary: 'List system permissions' })
  async listSystemPermissions(
    @Query() listSystemPermissionsDto: ListSystemPermissionsDto,
  ): Promise<CommonListResponseDto<SystemPermission>> {
    return this.listSystemPermissionsUseCase.execute(listSystemPermissionsDto);
  }
}

