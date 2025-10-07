import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetLockParamsDto } from './get-lock-params.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';

@Injectable({ scope: Scope.REQUEST })
export class GetLockParamsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getLockParamsDto: GetLockParamsDto,
  ): Promise<{ data: { hotelInfo: string; cardEncoderSectors: string } }> {
    try {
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

      const hotelInfo = hotel.getHotelInfoFromHotelData(
        tenant.omnilockHotelData,
      );

      if (!tenant.cardEncoderSectors) {
        throw new NotFoundException(
          'Card encoder sectors not found on tenant.',
        );
      }

      // RESPONSE

      return {
        data: {
          hotelInfo: hotelInfo,
          cardEncoderSectors: tenant.cardEncoderSectors,
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
