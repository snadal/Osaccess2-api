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

import { HotelManagementCreateAccessPolicyDto } from './hotel-management-create-access-policy.dto';
import { HotelManagementCreateAccessPolicyUseCase } from './hotel-management-create-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreateAccessPolicyController {
  constructor(
    private readonly hotelManagementCreateAccessPolicyUseCase: HotelManagementCreateAccessPolicyUseCase,
  ) {}

  @Post('extensions/hotel-management/access-policies')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management access-policy',
  })
  @HttpCode(HttpStatus.CREATED)
  async createAccessPolicy(
    @Body() dto: HotelManagementCreateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.hotelManagementCreateAccessPolicyUseCase.execute(dto);
  }
}
