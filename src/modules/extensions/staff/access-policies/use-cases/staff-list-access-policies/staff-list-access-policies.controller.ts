import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffListAccessPoliciesDto } from './staff-list-access-policies.dto';
import { StaffListAccessPoliciesUseCase } from './staff-list-access-policies.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListAccessPoliciesController {
  constructor(
    private readonly staffListAccessPoliciesUseCase: StaffListAccessPoliciesUseCase,
  ) {}

  @Get('extensions/staff/access-policies')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management access-policies',
  })
  async listAccessPolicies(
    @Query() dto: StaffListAccessPoliciesDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    return this.staffListAccessPoliciesUseCase.execute(dto);
  }
}
