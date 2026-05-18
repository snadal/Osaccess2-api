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

import { StaffDeleteUserUseCase } from './staff-delete-user.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteUserController {
  constructor(
    private readonly staffDeleteUserUseCase: StaffDeleteUserUseCase,
  ) {}

  @Delete('extensions/staff/users/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete staff management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffDeleteUserUseCase.execute({ id });
  }
}
