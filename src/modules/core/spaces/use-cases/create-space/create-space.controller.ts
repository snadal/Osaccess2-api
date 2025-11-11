import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Space } from '../../entities/space.entity';
import { CreateSpaceDto } from './create-space.dto';
import { CreateSpaceUseCase } from './create-space.use-case';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class CreateSpaceController {
  constructor(private readonly createSpaceUseCase: CreateSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('spaces')
  @Version('1')
  @ApiOperation({
    summary: 'Create space',
  })
  async createSpace(
    @Body() createSpaceDto: CreateSpaceDto,
  ): Promise<CommonSingleResponseDto<Space>> {
    return await this.createSpaceUseCase.execute(createSpaceDto);
  }
}
