import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { ListPermissionUseCase } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.use-case';
import { GetHotelManagementReservationListDto } from 'src/modules/extensions/hotel-management/use-cases/get-hotel-management-reservation-list/get-hotel-management-reservation-list.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class GetHotelManagementReservationListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly listPermissionUseCase: ListPermissionUseCase,
  ) {}

  async execute(
    getHotelManagementReservationListDto: GetHotelManagementReservationListDto,
  ): Promise<CommonListResponseDto<any>> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { ids, page, limit, sort, order } =
      getHotelManagementReservationListDto;

    return this.listPermissionUseCase.execute({
      ids,
      page,
      limit,
      sort,
      order,
      extensions: [EXTENSION_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT],
    });
  }
}
