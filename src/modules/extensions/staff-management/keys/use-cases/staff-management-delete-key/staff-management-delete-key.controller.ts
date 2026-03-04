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

import { StaffManagementDeleteKeyUseCase } from './staff-management-delete-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteKeyController {
  constructor(
    private readonly staffManagementDeleteKeyUseCase: StaffManagementDeleteKeyUseCase,
  ) {}

  @Delete('extensions/staff-management/keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteKeyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffManagementDeleteKeyUseCase.execute({ id });
  }
}
