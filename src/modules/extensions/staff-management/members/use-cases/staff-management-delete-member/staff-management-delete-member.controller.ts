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

import { StaffManagementDeleteMemberUseCase } from './staff-management-delete-member.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteMemberController {
  constructor(
    private readonly staffManagementDeleteMemberUseCase: StaffManagementDeleteMemberUseCase,
  ) {}

  @Delete('extensions/staff-management/members/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management member by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffMemberById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffManagementDeleteMemberUseCase.execute({ id });
  }
}
