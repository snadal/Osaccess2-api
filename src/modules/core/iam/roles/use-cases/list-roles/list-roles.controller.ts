import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Role } from '../../entities/roles.entity';
import { ListRolesDto } from './list-roles.dto';
import { ListRolesUseCase } from './list-roles.use-case';

@SwaggerDecorator('Core - Roles')
@Controller()
export class ListRolesController {
  constructor(private readonly listRolesUseCase: ListRolesUseCase) {}

  @Get('roles')
  @Version('1')
  @ApiOperation({
    summary: 'List roles',
  })
  async listRoles(
    @Query() listRolesDto: ListRolesDto,
  ): Promise<CommonListResponseDto<Role>> {
    return await this.listRolesUseCase.execute(listRolesDto);
  }
}
