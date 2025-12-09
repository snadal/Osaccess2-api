import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Role } from '../../entities/roles.entity';
import { UpdateRoleDto } from './update-role.dto';
import { UpdateRoleUseCase } from './update-role.use-case';

@SwaggerDecorator('Core - Roles')
@Controller()
export class UpdateRoleController {
  constructor(private readonly updateRoleUseCase: UpdateRoleUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('roles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update role by ID',
  })
  async updateRoleById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    updateRoleDto.id = id;
    return await this.updateRoleUseCase.execute(updateRoleDto);
  }
}
