import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelCheckoutAccessPolicyDto } from './hotel-checkout-access-policy.dto';
import { HotelCheckoutAccessPolicyUseCase } from './hotel-checkout-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelCheckoutAccessPolicyController {
  constructor(
    private readonly hotelCheckoutAccessPolicyUseCase: HotelCheckoutAccessPolicyUseCase,
  ) {}

  @Post('extensions/hotel/access-policies/:id/checkout')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary:
      'Register guest checkout on a hotel stay (revoke credentials, keep reservation history)',
  })
  @HttpCode(HttpStatus.OK)
  async checkoutAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelCheckoutAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.hotelCheckoutAccessPolicyUseCase.execute({ ...dto, id });
  }
}
