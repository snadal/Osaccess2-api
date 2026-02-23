import { Controller, Delete, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteShedulerDto } from './delete-sheduler.dto';
import { DeleteShedulerUseCase } from './delete-sheduler.use-case';

@SwaggerDecorator('Core - Shedulers')
@Controller()
export class DeleteShedulerController {
  constructor(private readonly deleteShedulerUseCase: DeleteShedulerUseCase) {}

  @Delete('shedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete sheduler by ID',
  })
  async deleteSheduler(
    @Param('id') id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteShedulerDto: DeleteShedulerDto = { id: Number(id) };
    return await this.deleteShedulerUseCase.execute(deleteShedulerDto);
  }
}
