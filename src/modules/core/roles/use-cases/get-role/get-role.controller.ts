import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Role } from '../../entities/roles.entity';
import { GetRoleDto } from './get-role.dto';
import { GetRoleUseCase } from './get-role.use-case';

@SwaggerDecorator('Core - Roles')
@Controller()
export class GetRoleController {
  constructor(private readonly getRoleUseCase: GetRoleUseCase) {}

  @Get('roles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get role by ID',
  })
  async getRoleById(
    @Param('id') id: number,
    @Query() getRoleDto: GetRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    getRoleDto.id = Number(id);
    return await this.getRoleUseCase.execute(getRoleDto);
  }
}
