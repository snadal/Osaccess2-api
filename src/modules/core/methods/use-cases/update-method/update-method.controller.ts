import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Method } from '../../entities/method.entity';
import { UpdateMethodDto } from './update-method.dto';
import { UpdateMethodUseCase } from './update-method.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class UpdateMethodController {
  constructor(private readonly updateMethodUseCase: UpdateMethodUseCase) {}

  @Put('methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update method by ID',
  })
  async updateMethodById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMethodDto: UpdateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    updateMethodDto.id = id;
    return await this.updateMethodUseCase.execute(updateMethodDto);
  }
}
