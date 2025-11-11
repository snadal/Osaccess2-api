import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Space } from '../../entities/space.entity';
import { GetSpaceDto } from './get-space.dto';
import { GetSpaceUseCase } from './get-space.use-case';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class GetSpaceController {
  constructor(private readonly getSpaceUseCase: GetSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('spaces/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get space by ID' })
  async getSpaceById(
    @Param('id') id: number,
    @Query() getSpaceDto: GetSpaceDto,
  ): Promise<CommonSingleResponseDto<Space>> {
    getSpaceDto.id = Number(id);
    return await this.getSpaceUseCase.execute(getSpaceDto);
  }
}
