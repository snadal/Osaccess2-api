import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionDto } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.dto';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class GetPermissionController {
  constructor(private readonly getPermissionUseCase: GetPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get a permission by ID',
  })
  async getPermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getPermissionDto: GetPermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    getPermissionDto.id = id;
    return await this.getPermissionUseCase.execute(getPermissionDto);
  }
}
