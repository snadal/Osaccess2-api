import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateAccessPolicyDto } from './staff-management-create-access-policy.dto';
import { StaffManagementCreateAccessPolicyUseCase } from './staff-management-create-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateAccessPolicyController {
  constructor(
    private readonly staffManagementCreateAccessPolicyUseCase: StaffManagementCreateAccessPolicyUseCase,
  ) {}

  @Post('extensions/staff-management/access-policies')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management access-policy',
  })
  @HttpCode(HttpStatus.CREATED)
  async createAccessPolicy(
    @Body() dto: StaffManagementCreateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.staffManagementCreateAccessPolicyUseCase.execute(dto);
  }
}
