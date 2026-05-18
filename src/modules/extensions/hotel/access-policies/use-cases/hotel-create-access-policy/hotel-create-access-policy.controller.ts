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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelCreateAccessPolicyDto } from './hotel-create-access-policy.dto';
import { HotelCreateAccessPolicyUseCase } from './hotel-create-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelCreateAccessPolicyController {
  constructor(
    private readonly hotelCreateAccessPolicyUseCase: HotelCreateAccessPolicyUseCase,
  ) {}

  @Post('extensions/hotel/access-policies')
  @Version('1')
  @RequireRights('hotel.checkin.create')
  @ApiOperation({
    summary: 'Create hotel management access-policy',
  })
  @HttpCode(HttpStatus.CREATED)
  async createAccessPolicy(
    @Body() dto: HotelCreateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.hotelCreateAccessPolicyUseCase.execute(dto);
  }
}
