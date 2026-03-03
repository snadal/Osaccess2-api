import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateMemberDto } from './staff-management-create-member.dto';
import { StaffManagementCreateMemberUseCase } from './staff-management-create-member.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateMemberController {
  constructor(
    private readonly staffManagementCreateMemberUseCase: StaffManagementCreateMemberUseCase,
  ) {}

  @Post('extensions/staff-management/members')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management member',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffMember(
    @Body() dto: StaffManagementCreateMemberDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.staffManagementCreateMemberUseCase.execute(dto);
  }
}
