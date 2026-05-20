import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelGetAccessPolicyDto } from './hotel-get-access-policy.dto';
import { HotelGetAccessPolicyUseCase } from './hotel-get-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelGetAccessPolicyController {
  constructor(
    private readonly hotelGetAccessPolicyUseCase: HotelGetAccessPolicyUseCase,
  ) {}

  @Get('extensions/hotel/access-policies/:id')
  @Version('1')
  @RequireRights('hotel.reservations.list')
  @ApiOperation({
    summary: 'Get hotel management access-policy by id',
  })
  async getAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelGetAccessPolicyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.hotelGetAccessPolicyUseCase.execute({
      ...(query as any),
      id,
    });
  }
}
