import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateUserDto } from './staff-management-create-user.dto';
import { StaffManagementCreateUserUseCase } from './staff-management-create-user.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateUserController {
  constructor(
    private readonly staffManagementCreateUserUseCase: StaffManagementCreateUserUseCase,
  ) {}

  @Post('extensions/staff-management/users')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management user',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffUser(
    @Body() dto: StaffManagementCreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.staffManagementCreateUserUseCase.execute(dto);
  }
}
