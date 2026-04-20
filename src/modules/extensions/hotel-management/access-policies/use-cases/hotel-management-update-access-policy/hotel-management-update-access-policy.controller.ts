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
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateAccessPolicyDto } from './hotel-management-update-access-policy.dto';
import { HotelManagementUpdateAccessPolicyUseCase } from './hotel-management-update-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdateAccessPolicyController {
  constructor(
    private readonly hotelManagementUpdateAccessPolicyUseCase: HotelManagementUpdateAccessPolicyUseCase,
  ) {}

  @Put('extensions/hotel-management/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.hotelManagementUpdateAccessPolicyUseCase.execute({
      ...(dto as any),
      id,
    });
  }
}
