import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { USER_ENTITY_INCLUDE_ENUM } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { GetHotelManagmentReservationListDto } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-reservation-list/get-hotel-managment-reservation-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class GetHotelManagmentReservationListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    getHotelManagmentReservationListDto: GetHotelManagmentReservationListDto,
  ): Promise<CommonListResponseDto<any>> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { ids } = getHotelManagmentReservationListDto;

    const hotelManagmentGuests = await this.listUsersUseCase.execute({
      ids,
      includeRelations: [USER_ENTITY_INCLUDE_ENUM.OWNED_PERMISSIONS],
    });

    // Unificamos todas las reservas (ownPermissions) de todos los usuarios en un solo array
    const allReservations = hotelManagmentGuests.data.flatMap(
      guest => guest.ownedPermissions || [],
    );

    // Paginación adaptada al array de reservas
    const total = allReservations.length;
    const page = 1;
    const limit = -1; // No pagination

    return buildListResponse({
      data: allReservations,
      total,
      page,
      limit,
      sort: COMMON_PAGINATION_SORT_ENUM.ID,
      order: COMMON_PAGINATION_ORDER_ENUM.ASC,
    });
  }
}
