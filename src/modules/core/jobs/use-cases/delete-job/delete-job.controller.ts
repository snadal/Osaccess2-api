import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteJobUseCase } from './delete-job.use-case';

@SwaggerDecorator('Core - Jobs')
@Controller()
export class DeleteJobController {
  constructor(private readonly deleteJobUseCase: DeleteJobUseCase) {}

  @Delete('jobs/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete job by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteJob(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteJobDto = { id };
    return await this.deleteJobUseCase.execute(deleteJobDto);
  }
}
