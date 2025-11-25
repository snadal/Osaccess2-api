import { Body, Controller, Post, UseGuards, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RolesGuard } from 'src/shared/auth/guards/roles.guard';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SystemPermission } from '../../entities/system-permission.entity';
import { CreateSystemPermissionDto } from './create-system-permission.dto';
import { CreateSystemPermissionUseCase } from './create-system-permission.use-case';

@SwaggerDecorator('Core - System Permissions')
@Controller()
@UseGuards(RolesGuard)
export class CreateSystemPermissionController {
  constructor(
    private readonly createSystemPermissionUseCase: CreateSystemPermissionUseCase,
  ) {}

  @Post('system-permissions')
  @Version('1')
  @ApiOperation({ summary: 'Create system permission' })
  async createSystemPermission(
    @Body() createSystemPermissionDto: CreateSystemPermissionDto,
  ): Promise<CommonSingleResponseDto<SystemPermission>> {
    return this.createSystemPermissionUseCase.execute(
      createSystemPermissionDto,
    );
  }
}

