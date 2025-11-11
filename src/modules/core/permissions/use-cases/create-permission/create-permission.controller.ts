import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Permission } from '../../entities/permission.entity';
import { CreatePermissionDto } from './create-permission.dto';
import { CreatePermissionUseCase } from './create-permission.use-case';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class CreatePermissionController {
  constructor(
    private readonly createPermissionUseCase: CreatePermissionUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('permissions')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new permission for a user',
  })
  async createPermission(
    @Request() req: any,
    @Body() createPermissionDto: CreatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    createPermissionDto.createdById = req.user.id;
    return await this.createPermissionUseCase.execute(createPermissionDto);
  }
}
