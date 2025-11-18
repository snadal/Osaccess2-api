import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessGroup } from '../../entities/access-group.entity';
import { CreateAccessGroupDto } from './create-access-group.dto';
import { CreateAccessGroupUseCase } from './create-access-group.use-case';

@SwaggerDecorator('Core - Access Groups')
@Controller()
export class CreateAccessGroupController {
  constructor(
    private readonly createAccessGroupUseCase: CreateAccessGroupUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('access-groups')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new access group',
  })
  async createAccessGroup(
    @Body() createAccessGroupDto: CreateAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    return await this.createAccessGroupUseCase.execute(createAccessGroupDto);
  }
}

