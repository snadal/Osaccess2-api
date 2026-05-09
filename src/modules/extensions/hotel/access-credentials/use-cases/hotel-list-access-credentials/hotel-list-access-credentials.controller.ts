import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelListAccessCredentialsDto } from './hotel-list-access-credentials.dto';
import { HotelListAccessCredentialsUseCase } from './hotel-list-access-credentials.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelListAccessCredentialsController {
  constructor(
    private readonly hotelListAccessCredentialsUseCase: HotelListAccessCredentialsUseCase,
  ) {}

  @Get('extensions/hotel/access-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management access-credentials',
  })
  async listAccessCredentials(
    @Query() dto: HotelListAccessCredentialsDto,
  ): Promise<CommonListResponseDto<AccessCredential>> {
    return await this.hotelListAccessCredentialsUseCase.execute(dto);
  }
}
