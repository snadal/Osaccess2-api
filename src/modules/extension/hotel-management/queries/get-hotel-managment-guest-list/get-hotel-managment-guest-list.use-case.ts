import { Injectable, Scope, Inject } from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetHotelManagmentGuestListDto } from './get-hotel-managment-guest-list.dto';
import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { GetUserListUseCase } from 'src/modules/core/user/queries/get-user-list/get-user-list.use-case';
import { User } from 'src/modules/core/user/entities/user.entity';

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
    try {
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
    } catch (error) {
      throw error;
    }
  }
}
