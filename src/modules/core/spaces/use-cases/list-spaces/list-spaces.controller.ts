import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Space } from '../../entities/space.entity';
import { ListSpacesDto } from './list-spaces.dto';
import { ListSpacesUseCase } from './list-spaces.use-case';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class ListSpacesController {
  constructor(private readonly listSpacesUseCase: ListSpacesUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('spaces')
  @Version('1')
  @ApiOperation({
    summary: 'Get space list',
  })
  async listSpaces(
    @Query() listSpacesDto: ListSpacesDto,
  ): Promise<CommonListResponseDto<Space>> {
    return this.listSpacesUseCase.execute(listSpacesDto);
  }
}
