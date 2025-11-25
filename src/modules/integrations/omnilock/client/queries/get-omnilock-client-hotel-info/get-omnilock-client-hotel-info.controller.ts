import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockClientHotelInfoDto } from 'src/modules/integrations/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.dto';
import { GetOmnilockClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockClientHotelInfoResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Client')
@Controller()
export class GetOmnilockClientHotelInfoController {
  constructor(
    private readonly getOmnilockClientHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
