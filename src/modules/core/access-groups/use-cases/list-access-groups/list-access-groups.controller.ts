import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ApiKey } from 'src/shared/auth/decorators/api-key.decorator';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessGroup } from '../../entities/access-group.entity';
import { ListAccessGroupsDto } from './list-access-groups.dto';
import { ListAccessGroupsUseCase } from './list-access-groups.use-case';

@SwaggerDecorator('Core - Access Groups')
@Controller()
export class ListAccessGroupsController {
  constructor(
    private readonly listAccessGroupsUseCase: ListAccessGroupsUseCase,
  ) {}

  @ApiKey()
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('access-groups')
  @Version('1')
  @ApiOperation({
    summary: 'List access groups',
  })
  async listAccessGroups(
    @Query() listAccessGroupsDto: ListAccessGroupsDto,
  ): Promise<CommonListResponseDto<AccessGroup>> {
    return await this.listAccessGroupsUseCase.execute(listAccessGroupsDto);
  }
}

