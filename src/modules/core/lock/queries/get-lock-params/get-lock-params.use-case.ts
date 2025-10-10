import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';
import { GetLockParamsDto } from 'src/modules/core/lock/queries/get-lock-params/get-lock-params.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetLockParamsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    _getLockParamsDto: GetLockParamsDto,
  ): Promise<{ data: { hotelInfo: string; cardEncoderSectors: string } }> {
    // GET Tenant

    const tenant = this.request.tenant;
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
