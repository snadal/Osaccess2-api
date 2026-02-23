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

import { Sheduler } from '../../entities/shedulers.entity';
import { UpdateShedulerDto } from './update-sheduler.dto';
import { UpdateShedulerUseCase } from './update-sheduler.use-case';

@SwaggerDecorator('Core - Shedulers')
@Controller()
export class UpdateShedulerController {
  constructor(private readonly updateShedulerUseCase: UpdateShedulerUseCase) {}

  @Put('shedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update sheduler by ID',
  })
  async updateShedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateShedulerDto: UpdateShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    updateShedulerDto.id = id;
    return await this.updateShedulerUseCase.execute(updateShedulerDto);
  }
}
