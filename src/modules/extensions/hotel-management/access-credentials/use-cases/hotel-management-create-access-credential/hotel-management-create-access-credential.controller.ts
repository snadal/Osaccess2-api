import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateAccessCredentialDto } from './hotel-management-create-access-credential.dto';
import { HotelManagementCreateAccessCredentialUseCase } from './hotel-management-create-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreateAccessCredentialController {
  constructor(
    private readonly hotelManagementCreateAccessCredentialUseCase: HotelManagementCreateAccessCredentialUseCase,
  ) {}

  @Post('extensions/hotel-management/access-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management access-credential',
  })
  async createAccessCredential(
    @Body() dto: HotelManagementCreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.hotelManagementCreateAccessCredentialUseCase.execute(dto);
  }
}
