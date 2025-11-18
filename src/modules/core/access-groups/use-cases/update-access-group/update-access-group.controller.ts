import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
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

import { AccessGroup } from '../../entities/access-group.entity';
import { UpdateAccessGroupDto } from './update-access-group.dto';
import { UpdateAccessGroupUseCase } from './update-access-group.use-case';

@SwaggerDecorator('Core - Access Groups')
@Controller()
export class UpdateAccessGroupController {
  constructor(
    private readonly updateAccessGroupUseCase: UpdateAccessGroupUseCase,
  ) {}
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('access-groups/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update access group by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessGroupById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessGroupDto: UpdateAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    updateAccessGroupDto.id = id;
    return await this.updateAccessGroupUseCase.execute(updateAccessGroupDto);
  }
}

