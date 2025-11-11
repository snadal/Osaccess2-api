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

import { Space } from '../../entities/space.entity';
import { UpdateSpaceDto } from './update-space.dto';
import { UpdateSpaceUseCase } from './update-space.use-case';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class UpdateSpaceController {
  constructor(private readonly updateSpaceUseCase: UpdateSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('spaces/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update space by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSpaceDto: UpdateSpaceDto,
  ): Promise<CommonSingleResponseDto<Space>> {
    updateSpaceDto.id = id;
    return await this.updateSpaceUseCase.execute(updateSpaceDto);
  }
}
