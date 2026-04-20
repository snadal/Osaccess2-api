import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListAccessPoliciesDto } from './hotel-management-list-access-policies.dto';
import { HotelManagementListAccessPoliciesUseCase } from './hotel-management-list-access-policies.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListAccessPoliciesController {
  constructor(
    private readonly hotelManagementListAccessPoliciesUseCase: HotelManagementListAccessPoliciesUseCase,
  ) {}

  @Get('extensions/hotel-management/access-policies')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management access-policies',
  })
  async listAccessPolicies(
    @Query() dto: HotelManagementListAccessPoliciesDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    return this.hotelManagementListAccessPoliciesUseCase.execute(dto);
  }
}
