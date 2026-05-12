import {
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteSchedulerDto } from './delete-scheduler.dto';
import { DeleteSchedulerUseCase } from './delete-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class DeleteSchedulerController {
  constructor(
    private readonly deleteSchedulerUseCase: DeleteSchedulerUseCase,
  ) {}

  @Delete('access-schedulers/:id')
  @Version('1')
  @ApiOperation({ summary: 'Delete access scheduler by ID' })
  async deleteSchedulerById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteSchedulerDto: DeleteSchedulerDto = { id };
    return this.deleteSchedulerUseCase.execute(deleteSchedulerDto);
  }
}
