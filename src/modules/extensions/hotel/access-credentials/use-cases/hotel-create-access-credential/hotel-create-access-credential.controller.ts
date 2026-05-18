import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelCreateAccessCredentialDto } from './hotel-create-access-credential.dto';
import { HotelCreateAccessCredentialUseCase } from './hotel-create-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelCreateAccessCredentialController {
  constructor(
    private readonly hotelCreateAccessCredentialUseCase: HotelCreateAccessCredentialUseCase,
  ) {}

  @Post('extensions/hotel/access-credentials')
  @Version('1')
  @RequireRights('hotel.checkin.create')
  @ApiOperation({
    summary: 'Create hotel management access-credential',
  })
  async createAccessCredential(
    @Body() dto: HotelCreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.hotelCreateAccessCredentialUseCase.execute(dto);
  }
}
