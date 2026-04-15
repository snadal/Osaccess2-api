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
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementGetAccessPolicyDto } from './hotel-management-get-access-policy.dto';
import { HotelManagementGetAccessPolicyUseCase } from './hotel-management-get-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGetAccessPolicyController {
  constructor(
    private readonly hotelManagementGetAccessPolicyUseCase: HotelManagementGetAccessPolicyUseCase,
  ) {}

  @Get('extensions/hotel-management/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management access-policy by id',
  })
  async getAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelManagementGetAccessPolicyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.hotelManagementGetAccessPolicyUseCase.execute({
      ...(query as any),
      id,
    });
  }
}
