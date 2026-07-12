import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

@Injectable({ scope: Scope.REQUEST })
export class GetLockParamsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getSettingsUseCase: GetSettingsUseCase,
  ) {}

  async execute(): Promise<{
    data: { hotelInfo: string; cardEncoderSectors: string };
  }> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new NotFoundException('Tenant not found on request.');
    }
    if (!tenant.omnilockHotelData) {
      throw new NotFoundException('Omnilock hotel data not found on tenant.');
    }

    const hotel = ScienerTTLockHotel;
    hotel.newInstanceByHotelData(tenant.omnilockHotelData);

    const hotelInfo = hotel.getHotelInfoFromHotelData(tenant.omnilockHotelData);

    const activeSettings = await getActiveSettings(this.getSettingsUseCase);
    if (!activeSettings?.cardEncoderSectors) {
      throw new NotFoundException(
        'Card encoder sectors not found on settings.',
      );
    }

    return {
      data: {
        hotelInfo: hotelInfo,
        cardEncoderSectors: activeSettings.cardEncoderSectors,
      },
    };
  }
}
