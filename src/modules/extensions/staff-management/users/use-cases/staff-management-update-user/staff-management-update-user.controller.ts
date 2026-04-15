import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateUserDto } from './staff-management-update-user.dto';
import { StaffManagementUpdateUserUseCase } from './staff-management-update-user.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateUserController {
  constructor(
    private readonly staffManagementUpdateUserUseCase: StaffManagementUpdateUserUseCase,
  ) {}

  @Put('extensions/staff-management/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffUserById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    dto.id = id;
    return await this.staffManagementUpdateUserUseCase.execute(dto);
  }
}
