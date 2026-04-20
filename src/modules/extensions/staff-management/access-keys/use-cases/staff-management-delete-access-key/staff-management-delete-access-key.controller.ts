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

import { StaffManagementDeleteAccessKeyUseCase } from './staff-management-delete-access-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteAccessKeyController {
  constructor(
    private readonly staffManagementDeleteAccessKeyUseCase: StaffManagementDeleteAccessKeyUseCase,
  ) {}

  @Delete('extensions/staff-management/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffManagementDeleteAccessKeyUseCase.execute({ id });
  }
}
