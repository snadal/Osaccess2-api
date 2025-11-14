import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Floor } from '../../entities/floor.entity';
import { CreateFloorDto } from './create-floor.dto';
import { CreateFloorUseCase } from './create-floor.use-case';

@SwaggerDecorator('Core - Floors')
@Controller()
export class CreateFloorController {
  constructor(private readonly createFloorUseCase: CreateFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('floors')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new floor',
  })
  async createFloor(
    @Body() createFloorDto: CreateFloorDto,
  ): Promise<CommonSingleResponseDto<Floor>> {
    return await this.createFloorUseCase.execute(createFloorDto);
  }
}
