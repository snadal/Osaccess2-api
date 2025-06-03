import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetPermissionDto } from './get-permission.dto';
import { GetPermissionUseCase } from './get-permission.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class GetPermissionController {
  constructor(private readonly getPermissionUseCase: GetPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('permissions/:id')
  async getPermissionById(
    @Param('id') id: string,
    @Query() getPermissionDto: GetPermissionDto,
  ): Promise<any> {
    getPermissionDto.id = parseInt(id);
    return await this.getPermissionUseCase.execute(getPermissionDto);
  }
}
