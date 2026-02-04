import {
  Controller,
  Delete,
  HttpCode,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto/common-response.dto';

import { DeletePermissionDto } from './delete-permission.dto';
import { DeletePermissionUseCase } from './delete-permission.use-case';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class DeletePermissionController {
  constructor(
    private readonly deletePermissionUseCase: DeletePermissionUseCase,
  ) {}

  @Delete('permissions/:id')
  @Version('1')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Delete permission by ID',
  })
  async deletePermissionById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deletePermissionDto: DeletePermissionDto = { id };
    return await this.deletePermissionUseCase.execute(deletePermissionDto);
  }
}
