import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListAccessCredentialsDto } from './hotel-management-list-access-credentials.dto';
import { HotelManagementListAccessCredentialsUseCase } from './hotel-management-list-access-credentials.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListAccessCredentialsController {
  constructor(
    private readonly hotelManagementListAccessCredentialsUseCase: HotelManagementListAccessCredentialsUseCase,
  ) {}

  @Get('extensions/hotel-management/access-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management access-credentials',
  })
  async listAccessCredentials(
    @Query() dto: HotelManagementListAccessCredentialsDto,
  ): Promise<CommonListResponseDto<AccessCredential>> {
    return await this.hotelManagementListAccessCredentialsUseCase.execute(dto);
  }
}
