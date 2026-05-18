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

import { StaffDeleteAccessKeyUseCase } from './staff-delete-access-key.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteAccessKeyController {
  constructor(
    private readonly staffDeleteAccessKeyUseCase: StaffDeleteAccessKeyUseCase,
  ) {}

  @Delete('extensions/staff/access-keys/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete staff management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffDeleteAccessKeyUseCase.execute({ id });
  }
}
