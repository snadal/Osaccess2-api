import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionDto } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.dto';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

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
