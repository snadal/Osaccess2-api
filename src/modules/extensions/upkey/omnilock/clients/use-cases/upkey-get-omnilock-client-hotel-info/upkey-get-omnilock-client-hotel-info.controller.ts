import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import type { UpkeyGetOmnilockClientHotelInfoResponseDto } from './upkey-get-omnilock-client-hotel-info.dto';
import { UpkeyGetOmnilockClientHotelInfoUseCase } from './upkey-get-omnilock-client-hotel-info.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetOmnilockClientHotelInfoController {
  constructor(
    private readonly upkeyGetOmnilockClientHotelInfoUseCase: UpkeyGetOmnilockClientHotelInfoUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/client/hotel-info')
  @ApiOperation({
    summary: 'Get Omnilock client hotel info for Upkey',
    description:
      'Proxies Omnilock GET clients/hotelInfo using tenant credentials. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyGetOmnilockClientHotelInfo(): Promise<{
    data: UpkeyGetOmnilockClientHotelInfoResponseDto;
  }> {
    return this.upkeyGetOmnilockClientHotelInfoUseCase.execute();
  }
}
