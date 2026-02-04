import { Controller, Delete, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteMethodDto } from './delete-method.dto';
import { DeleteMethodUseCase } from './delete-method.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class DeleteMethodController {
  constructor(private readonly deleteMethodUseCase: DeleteMethodUseCase) {}

  @Delete('methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete method by ID',
  })
  async deleteMethod(
    @Param('id') id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteMethodDto: DeleteMethodDto = { id: Number(id) };
    return await this.deleteMethodUseCase.execute(deleteMethodDto);
  }
}
