import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Role } from '../../entities/roles.entity';
import { CreateRoleDto } from './create-role.dto';
import { CreateRoleUseCase } from './create-role.use-case';

@SwaggerDecorator('Core - Roles')
@Controller()
export class CreateRoleController {
  constructor(private readonly createRoleUseCase: CreateRoleUseCase) {}

  @Post('roles')
  @Version('1')
  @RequireRights('staff.roles.create')
  @ApiOperation({ summary: 'Create role' })
  async createRole(
    @Body() createRoleDto: CreateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    return this.createRoleUseCase.execute(createRoleDto);
  }
}
