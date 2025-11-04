import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserListUseCase } from 'src/modules/core/user/queries/get-user-list/get-user-list.use-case';
import { GetHotelManagmentGuestListDto } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetHotelManagmentGuestListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getUserListUseCase: GetUserListUseCase,
  ) {}

  async execute(
    getHotelManagmentGuestListDto: GetHotelManagmentGuestListDto,
  ): Promise<{ data: User[]; pagination: CommonPaginationResponseDto }> {
    const {
      ids,
      isActive = true,
      createdAtStart,
      createdAtEnd,
    } = getHotelManagmentGuestListDto;

    const hotelManagmentGuests = await this.getUserListUseCase.execute({
      ids,
      isActive,
      extensions: [USER_ENTITY_EXTENSION_ENUM.HOTEL_MANAGEMENT],
      include: [USER_ENTITY_INCLUDE_ENUM.OWN_PERMISSIONS],
      createdAtStart,
      createdAtEnd,
      hasOwnPermissionsOnly: false,
    });

    return {
      data: hotelManagmentGuests.data,
      pagination: hotelManagmentGuests.pagination,
    };
  }
}
