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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteFloorDto } from './delete-floor.dto';
import { DeleteFloorUseCase } from './delete-floor.use-case';

@SwaggerDecorator('Core - Floors')
@Controller()
export class DeleteFloorController {
  constructor(private readonly deleteFloorUseCase: DeleteFloorUseCase) {}

  @Delete('floors/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.delete')
  @ApiOperation({
    summary: 'Delete floor by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteFloorById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteFloorDto: DeleteFloorDto = { id };
    return await this.deleteFloorUseCase.execute(deleteFloorDto);
  }
}
