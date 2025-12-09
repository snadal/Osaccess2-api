import { Body, Controller, Delete, UseGuards, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Right, RightGuard } from 'src/modules/core/system-permissions';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteSystemPermissionDto } from './delete-system-permission.dto';
import { DeleteSystemPermissionUseCase } from './delete-system-permission.use-case';

@SwaggerDecorator('Core - System Permissions')
@Controller()
@UseGuards(RightGuard)
export class DeleteSystemPermissionController {
  constructor(
    private readonly deleteSystemPermissionUseCase: DeleteSystemPermissionUseCase,
  ) {}

  @Right('system-permissions.delete')
  @Delete('system-permissions')
  @Version('1')
  @ApiOperation({ summary: 'Delete system permission' })
  async deleteSystemPermission(
    @Body() deleteSystemPermissionDto: DeleteSystemPermissionDto,
  ): Promise<CommonDeleteResponseDto> {
    return this.deleteSystemPermissionUseCase.execute(
      deleteSystemPermissionDto,
    );
  }
}
