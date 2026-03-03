import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetMemberDto } from './staff-management-get-member.dto';
import { StaffManagementGetMemberUseCase } from './staff-management-get-member.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetMemberController {
  constructor(
    private readonly staffManagementGetMemberUseCase: StaffManagementGetMemberUseCase,
  ) {}

  @Get('extensions/staff-management/members/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management member by id',
  })
  async getStaffMemberById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetMemberDto, 'id'>,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.staffManagementGetMemberUseCase.execute({ ...query, id });
  }
}
