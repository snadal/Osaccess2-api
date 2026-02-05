import { Controller, Get, Query, Version } from '@nestjs/common';
import {
  OmnilockGetClientHotelInfoDto,
  OmnilockGetClientHotelInfoResponseData,
} from 'src/modules/integrations/omnilock/modules/client/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.dto';
import { OmnilockGetClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/modules/client/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
  ): Promise<{ data: OmnilockGetClientHotelInfoResponseData }> {
    return this.omnilockGetClientHotelInfoUseCase.execute(
      omnilockGetClientHotelInfoDto,
    );
  }
}
