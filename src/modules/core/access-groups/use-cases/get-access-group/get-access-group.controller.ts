import {
  Controller,
  Get,
  Param,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessGroup } from '../../entities/access-group.entity';
import { GetAccessGroupDto } from './get-access-group.dto';
import { GetAccessGroupUseCase } from './get-access-group.use-case';

@SwaggerDecorator('Core - Access Groups')
@Controller()
export class GetAccessGroupController {
  constructor(private readonly getAccessGroupUseCase: GetAccessGroupUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('access-groups/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get access group by ID',
  })
  async getAccessGroupById(
    @Param('id') id: number,
    @Query() getAccessGroupDto: GetAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    getAccessGroupDto.id = Number(id);
    return await this.getAccessGroupUseCase.execute(getAccessGroupDto);
  }
}

