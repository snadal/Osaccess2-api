import { Injectable, Scope, Inject, BadRequestException } from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetHotelManagmentReservationListDto } from './get-hotel-managment-reservation-list.dto';
import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { GetUserListUseCase } from 'src/modules/core/user/queries/get-user-list/get-user-list.use-case';

@Injectable({ scope: Scope.REQUEST })
export class GetHotelManagmentReservationListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getUserListUseCase: GetUserListUseCase,
  ) {}

  async execute(
    getHotelManagmentReservationListDto: GetHotelManagmentReservationListDto,
  ): Promise<{ data: any[]; pagination: CommonPaginationResponseDto }> {
    try {
      const tenant = this.request.tenant;

      if (!tenant) {
        throw new BadRequestException('Tenant not found');
      }

      if (!tenant.hasHotelManagementExtension) {
        throw new BadRequestException('Hotel management extension not found');
      }

      const {
        ids,
        isActive = true,
        createdAtStart,
        createdAtEnd,
      } = getHotelManagmentReservationListDto;

      const hotelManagmentGuests = await this.getUserListUseCase.execute({
        ids,
        isActive,
        extensions: [USER_ENTITY_EXTENSION_ENUM.HOTEL_MANAGEMENT],
        include: [USER_ENTITY_INCLUDE_ENUM.OWN_PERMISSIONS],
        createdAtStart,
        createdAtEnd,
        hasOwnPermissionsOnly: true,
      });

      // Unificamos todas las reservas (ownPermissions) de todos los usuarios en un solo array
      const allReservations = hotelManagmentGuests.data.flatMap(
        guest => guest.ownPermissions || [],
      );

      // Paginación adaptada al array de reservas
      const total = allReservations.length;
      const page = 1;
      const limit = -1; // No pagination
      const lastPage = 1;

      return {
        data: allReservations,
        pagination: {
          resource: 'hotelManagmentReservation',
          total,
          page,
          limit,
          lastPage,
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
