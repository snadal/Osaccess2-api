import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class GetLockParamsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(): Promise<{
    data: { hotelInfo: string; cardEncoderSectors: string };
  }> {
    // GET Tenant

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
    if (!tenant.cardEncoderSectors) {
      throw new NotFoundException('Card encoder sectors not found on tenant.');
    }

    // RESPONSE

    return {
      data: {
        hotelInfo: hotelInfo,
        cardEncoderSectors: tenant.cardEncoderSectors,
      },
    };
  }
}
