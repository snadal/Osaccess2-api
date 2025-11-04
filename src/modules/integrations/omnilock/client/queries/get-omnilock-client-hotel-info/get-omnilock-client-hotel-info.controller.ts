import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockClientHotelInfoDto } from 'src/modules/integrations/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.dto';
import { GetOmnilockClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';

import { GetOmnilockClientHotelInfoResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Client')
@Controller()
export class GetOmnilockClientHotelInfoController {
  constructor(
    private readonly getOmnilockClientHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/client/hotel-info')
  async getClientHotelInfo(
    @Query() getOmnilockClientHotelInfoDto: GetOmnilockClientHotelInfoDto,
  ): Promise<GetOmnilockClientHotelInfoResponseData> {
    return this.getOmnilockClientHotelInfoUseCase.execute(
      getOmnilockClientHotelInfoDto,
    );
  }
}
