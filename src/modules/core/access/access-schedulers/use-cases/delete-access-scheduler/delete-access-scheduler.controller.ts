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

import { DeleteAccessSchedulerDto } from './delete-access-scheduler.dto';
import { DeleteAccessSchedulerUseCase } from './delete-access-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class DeleteAccessSchedulerController {
  constructor(
    private readonly deleteAccessSchedulerUseCase: DeleteAccessSchedulerUseCase,
  ) {}

  @Delete('access-schedulers/:id')
  @Version('1')
  @ApiOperation({ summary: 'Delete access scheduler by ID' })
  async deleteAccessSchedulerById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessSchedulerDto: DeleteAccessSchedulerDto = { id };
    return this.deleteAccessSchedulerUseCase.execute(deleteAccessSchedulerDto);
  }
}
