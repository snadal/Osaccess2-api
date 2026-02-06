import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockGetClientHotelInfoDto,
  OmnilockGetClientHotelInfoResponseDto,
} from './omnilock-get-client-hotel-info.dto';
import { OmnilockGetClientHotelInfoUseCase } from './omnilock-get-client-hotel-info.use-case';

@SwaggerDecorator('Integrations - Omnilock - Client')
@Controller()
export class OmnilockGetClientHotelInfoController {
  constructor(
    private readonly omnilockGetClientHotelInfoUseCase: OmnilockGetClientHotelInfoUseCase,
  ) {}

  @Get('integrations/omnilock/client/hotel-info')
  @Version('1')
  async getClientHotelInfo(
    @Query() omnilockGetClientHotelInfoDto: OmnilockGetClientHotelInfoDto,
  ): Promise<{ data: OmnilockGetClientHotelInfoResponseDto }> {
    return this.omnilockGetClientHotelInfoUseCase.execute(
      omnilockGetClientHotelInfoDto,
    );
  }
}
