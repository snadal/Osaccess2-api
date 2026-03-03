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
import { User } from 'src/modules/core/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateMemberDto } from './staff-management-update-member.dto';
import { StaffManagementUpdateMemberUseCase } from './staff-management-update-member.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateMemberController {
  constructor(
    private readonly staffManagementUpdateMemberUseCase: StaffManagementUpdateMemberUseCase,
  ) {}

  @Put('extensions/staff-management/members/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management member by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffMemberById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateMemberDto,
  ): Promise<CommonSingleResponseDto<User>> {
    dto.id = id;
    return await this.staffManagementUpdateMemberUseCase.execute(dto);
  }
}
