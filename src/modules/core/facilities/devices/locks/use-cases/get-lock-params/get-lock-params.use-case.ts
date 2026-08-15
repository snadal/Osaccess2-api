import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import {
  decodeScienerPassword,
  ScienerTTLockHotel,
} from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { OmnilockGetClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/modules/clients/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { GetLockParamsResponseDto } from './get-lock-params.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetLockParamsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly requestContext: RequestContextService,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly omnilockGetClientHotelInfoUseCase: OmnilockGetClientHotelInfoUseCase,
  ) {}

  async execute(): Promise<{
    data: GetLockParamsResponseDto;
  }> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new NotFoundException('Tenant not found on request.');
    }
    // if (!tenant.omnilockHotelData) {
    //   throw new NotFoundException('Omnilock hotel data not found on tenant.');
    // }

    // const hotel = ScienerTTLockHotel;
    // hotel.newInstanceByHotelData(tenant.omnilockHotelData);

    // const hotelInfo = hotel.getHotelInfoFromHotelData(tenant.omnilockHotelData);

    const { data: omnilockHotelInfo } =
      await this.omnilockGetClientHotelInfoUseCase.execute({});

    if (!omnilockHotelInfo.hotelInfo) {
      throw new NotFoundException('Omnilock hotel info not found.');
    }

    const hotelInfo = omnilockHotelInfo.hotelInfo;

    this.logHotelInfoDecodeComparison(tenant.omnilockHotelData, hotelInfo);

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
        isFromOmnilock: true,
      },
    };
  }

  private logHotelInfoDecodeComparison(
    omnilockHotelData: string | undefined,
    omnilockHotelInfo: string,
  ): void {
    try {
      if (!omnilockHotelData) {
        this.logger.warn(
          this.constructor.name,
          'Cannot compare hotelInfo decode: tenant.omnilockHotelData is missing.',
        );
        return;
      }

      const hotelInfoFromHotelData =
        ScienerTTLockHotel.getHotelInfoFromHotelData(omnilockHotelData);
      const decodedFromHotelData = decodeScienerPassword(
        hotelInfoFromHotelData,
      );
      const decodedFromOmnilock = decodeScienerPassword(omnilockHotelInfo);

      const [hotelNumberFromData, icKeyFromData, aesKeyFromData] =
        decodedFromHotelData.split(',');
      const [hotelNumberFromOmnilock, icKeyFromOmnilock, aesKeyFromOmnilock] =
        decodedFromOmnilock.split(',');

      const fieldsMatch =
        hotelNumberFromData === hotelNumberFromOmnilock &&
        icKeyFromData === icKeyFromOmnilock &&
        aesKeyFromData === aesKeyFromOmnilock;

      this.logger.debug(
        this.constructor.name,
        `hotelInfo decode comparison: match=${fieldsMatch}; fromHotelData=${decodedFromHotelData}; fromOmnilock=${decodedFromOmnilock}`,
      );
    } catch (error) {
      this.logger.warn(
        this.constructor.name,
        `Failed to compare hotelInfo decodes: ${error?.message || error}`,
      );
    }
  }
}
