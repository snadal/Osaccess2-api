import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetOmnilockClientHotelInfoDto } from 'src/modules/integrations/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.dto';
import { GetOmnilockClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockClientHotelInfoResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Client')
@Controller()
export class GetOmnilockClientHotelInfoController {
  constructor(
    private readonly getOmnilockClientHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
  ) {}

  @Get('integrations/omnilock/client/hotel-info')
  @Version('1')
  async getClientHotelInfo(
    @Query() getOmnilockClientHotelInfoDto: GetOmnilockClientHotelInfoDto,
  ): Promise<GetOmnilockClientHotelInfoResponseData> {
    return this.getOmnilockClientHotelInfoUseCase.execute(
      getOmnilockClientHotelInfoDto,
    );
  }
}
