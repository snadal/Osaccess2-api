import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelListAccessPoliciesDto } from './hotel-list-access-policies.dto';
import { HotelListAccessPoliciesUseCase } from './hotel-list-access-policies.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelListAccessPoliciesController {
  constructor(
    private readonly hotelListAccessPoliciesUseCase: HotelListAccessPoliciesUseCase,
  ) {}

  @Get('extensions/hotel/access-policies')
  @Version('1')
  @RequireRights('hotel.reservations.list')
  @ApiOperation({
    summary: 'List hotel management access-policies',
  })
  async listAccessPolicies(
    @Query() dto: HotelListAccessPoliciesDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    return this.hotelListAccessPoliciesUseCase.execute(dto);
  }
}
