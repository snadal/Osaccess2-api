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
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { SubSpace } from '../../entities/sub-space.entity';
import { ListSubSpacesDto } from './list-sub-spaces.dto';
import { ListSubSpacesUseCase } from './list-sub-spaces.use-case';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class ListSubSpacesController {
  constructor(private readonly listSubSpacesUseCase: ListSubSpacesUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('spaces/:spaceId/sub-spaces')
  @Version('1')
  @ApiOperation({
    summary: 'List sub-spaces by space ID',
  })
  async listSubSpacesBySpace(
    @Param('spaceId', ParseIntPipe) spaceId: number,
    @Query() listSubSpacesDto: ListSubSpacesDto,
  ): Promise<CommonListResponseDto<SubSpace>> {
    listSubSpacesDto.spaceIds = [spaceId];
    return await this.listSubSpacesUseCase.execute(listSubSpacesDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('sub-spaces')
  @Version('1')
  @ApiOperation({
    summary: 'List sub-spaces',
  })
  async listSubSpaces(
    @Query() listSubSpacesDto: ListSubSpacesDto,
  ): Promise<CommonListResponseDto<SubSpace>> {
    return await this.listSubSpacesUseCase.execute(listSubSpacesDto);
  }
}
