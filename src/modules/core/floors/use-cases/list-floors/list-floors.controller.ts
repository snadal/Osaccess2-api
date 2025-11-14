import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Floor } from '../../entities/floor.entity';
import { ListFloorsDto } from './list-floors.dto';
import { ListFloorsUseCase } from './list-floors.use-case';

@SwaggerDecorator('Core - Floors')
@Controller()
export class ListFloorsController {
  constructor(private readonly listFloorsUseCase: ListFloorsUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('floors')
  @Version('1')
  @ApiOperation({
    summary: 'List floors',
  })
  async listFloors(
    @Query() listFloorsDto: ListFloorsDto,
  ): Promise<CommonListResponseDto<Floor>> {
    return await this.listFloorsUseCase.execute(listFloorsDto);
  }
}
