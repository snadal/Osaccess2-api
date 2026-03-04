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

import { StaffManagementDeleteUserUseCase } from './staff-management-delete-user.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteUserController {
  constructor(
    private readonly staffManagementDeleteUserUseCase: StaffManagementDeleteUserUseCase,
  ) {}

  @Delete('extensions/staff-management/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffManagementDeleteUserUseCase.execute({ id });
  }
}
