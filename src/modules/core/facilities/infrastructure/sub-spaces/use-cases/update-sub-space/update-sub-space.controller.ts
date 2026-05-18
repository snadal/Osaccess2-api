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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SubSpace } from '../../entities/sub-space.entity';
import { UpdateSubSpaceDto } from './update-sub-space.dto';
import { UpdateSubSpaceUseCase } from './update-sub-space.use-case';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class UpdateSubSpaceController {
  constructor(private readonly updateSubSpaceUseCase: UpdateSubSpaceUseCase) {}

  @Put('sub-spaces/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.update')
  @ApiOperation({
    summary: 'Update sub-space by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateSubSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSubSpaceDto: UpdateSubSpaceDto,
  ): Promise<CommonSingleResponseDto<SubSpace>> {
    updateSubSpaceDto.id = id;
    return await this.updateSubSpaceUseCase.execute(updateSubSpaceDto);
  }
}
