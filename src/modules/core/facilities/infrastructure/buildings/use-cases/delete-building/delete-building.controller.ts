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

import { DeleteBuildingUseCase } from './delete-building.use-case';

@SwaggerDecorator('Core - Buildings')
@Controller()
export class DeleteBuildingController {
  constructor(private readonly deleteBuildingUseCase: DeleteBuildingUseCase) {}

  @Delete('buildings/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.delete')
  @ApiOperation({
    summary: 'Delete building by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteBuilding(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteBuildingDto = { id };
    return await this.deleteBuildingUseCase.execute(deleteBuildingDto);
  }
}
