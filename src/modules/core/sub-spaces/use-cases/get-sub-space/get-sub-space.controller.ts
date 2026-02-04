import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SubSpace } from '../../entities/sub-space.entity';
import { GetSubSpaceDto } from './get-sub-space.dto';
import { GetSubSpaceUseCase } from './get-sub-space.use-case';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class GetSubSpaceController {
  constructor(private readonly getSubSpaceUseCase: GetSubSpaceUseCase) {}

  @Get('sub-spaces/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get sub-space by ID',
  })
  async getSubSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getSubSpaceDto: GetSubSpaceDto,
  ): Promise<CommonSingleResponseDto<SubSpace>> {
    getSubSpaceDto.id = id;
    return await this.getSubSpaceUseCase.execute(getSubSpaceDto);
  }
}
