import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListAccessPoliciesDto } from './staff-management-list-access-policies.dto';
import { StaffManagementListAccessPoliciesUseCase } from './staff-management-list-access-policies.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListAccessPoliciesController {
  constructor(
    private readonly staffManagementListAccessPoliciesUseCase: StaffManagementListAccessPoliciesUseCase,
  ) {}

  @Get('extensions/staff-management/access-policies')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management access-policies',
  })
  async listAccessPolicies(
    @Query() dto: StaffManagementListAccessPoliciesDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    return this.staffManagementListAccessPoliciesUseCase.execute(dto);
  }
}
