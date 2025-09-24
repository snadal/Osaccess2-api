import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockClientHotelInfoUseCase } from './get-omnilock-client-hotel-info.use-case';
import { GetOmnilockClientHotelInfoDto } from './get-omnilock-client-hotel-info.dto';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Service - Omnilock - Client')
@Controller()
export class GetOmnilockClientHotelInfoController {
  constructor(
    private readonly getOmnilockClientHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/services/omnilock/client/hotel-info')
  async getClientHotelInfo(
    @Query() getOmnilockClientHotelInfoDto: GetOmnilockClientHotelInfoDto,
  ): Promise<any> {
    return this.getOmnilockClientHotelInfoUseCase.execute(
      getOmnilockClientHotelInfoDto,
    );
  }
}
