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

import { StaffManagementDeleteAccessPolicyUseCase } from './staff-management-delete-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteAccessPolicyController {
  constructor(
    private readonly staffManagementDeleteAccessPolicyUseCase: StaffManagementDeleteAccessPolicyUseCase,
  ) {}

  @Delete('extensions/staff-management/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return this.staffManagementDeleteAccessPolicyUseCase.execute({ id });
  }
}
