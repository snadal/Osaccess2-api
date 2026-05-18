import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelUpdateAccessPolicyDto } from './hotel-update-access-policy.dto';
import { HotelUpdateAccessPolicyUseCase } from './hotel-update-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelUpdateAccessPolicyController {
  constructor(
    private readonly hotelUpdateAccessPolicyUseCase: HotelUpdateAccessPolicyUseCase,
  ) {}

  @Put('extensions/hotel/access-policies/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary: 'Update hotel management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelUpdateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.hotelUpdateAccessPolicyUseCase.execute({
      ...(dto as any),
      id,
    });
  }
}
