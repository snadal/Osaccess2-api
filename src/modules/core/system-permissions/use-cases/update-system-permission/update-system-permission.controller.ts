import { Body, Controller, Put, UseGuards, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SystemPermission } from '../../entities/system-permission.entity';
import { UpdateSystemPermissionDto } from './update-system-permission.dto';
import { UpdateSystemPermissionUseCase } from './update-system-permission.use-case';

@SwaggerDecorator('Core - System Permissions')
@Controller()
@UseGuards(RightGuard)
export class UpdateSystemPermissionController {
  constructor(
    private readonly updateSystemPermissionUseCase: UpdateSystemPermissionUseCase,
  ) {}

  @Right('system-permissions.update')
  @Put('system-permissions')
  @Version('1')
  @ApiOperation({ summary: 'Update system permission' })
  async updateSystemPermission(
    @Body() updateSystemPermissionDto: UpdateSystemPermissionDto,
  ): Promise<CommonSingleResponseDto<SystemPermission>> {
    return this.updateSystemPermissionUseCase.execute(
      updateSystemPermissionDto,
    );
  }
}
