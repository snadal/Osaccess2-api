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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateUserDto } from './staff-create-user.dto';
import { StaffCreateUserUseCase } from './staff-create-user.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateUserController {
  constructor(
    private readonly staffCreateUserUseCase: StaffCreateUserUseCase,
  ) {}

  @Post('extensions/staff/users')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create staff management user',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffUser(
    @Body() dto: StaffCreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.staffCreateUserUseCase.execute(dto);
  }
}
