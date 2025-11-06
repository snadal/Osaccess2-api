import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { GetHotelManagmentGuestListDto } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class GetHotelManagmentGuestListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    getHotelManagmentGuestListDto: GetHotelManagmentGuestListDto,
  ): Promise<CommonListResponseDto<User>> {
    const { ids, isActive = true } = getHotelManagmentGuestListDto;

    const hotelManagmentGuests = await this.listUsersUseCase.execute({
      ids,
      includeRelations: [USER_ENTITY_INCLUDE_ENUM.OWN_PERMISSIONS],
    });

    return buildListResponse({
      data: hotelManagmentGuests.data,
      total: hotelManagmentGuests.meta.pagination.total,
      page: hotelManagmentGuests.meta.pagination.page,
      limit: hotelManagmentGuests.meta.pagination.limit,
      sort: COMMON_PAGINATION_SORT_ENUM.ID,
      order: COMMON_PAGINATION_ORDER_ENUM.ASC,
    });
  }
}
