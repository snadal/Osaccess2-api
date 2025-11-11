import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Permission } from '../../entities/permission.entity';
import { ListPermissionDto } from './list-permission.dto';
import { ListPermissionUseCase } from './list-permission.use-case';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class ListPermissionController {
  constructor(private readonly listPermissionUseCase: ListPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('permissions')
  @Version('1')
  @ApiOperation({
    summary: 'Get a list of permissions',
  })
  async listPermission(
    @Query() listPermissionDto: ListPermissionDto,
  ): Promise<CommonListResponseDto<Permission>> {
    return await this.listPermissionUseCase.execute(listPermissionDto);
  }
}
