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

import { StaffManagementDeletePermissionUseCase } from './staff-management-delete-permission.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeletePermissionController {
  constructor(
    private readonly staffManagementDeletePermissionUseCase: StaffManagementDeletePermissionUseCase,
  ) {}

  @Delete('extensions/staff-management/permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management permission by id',
  })
  @HttpCode(HttpStatus.OK)
  async deletePermissionById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return this.staffManagementDeletePermissionUseCase.execute({ id });
  }
}
