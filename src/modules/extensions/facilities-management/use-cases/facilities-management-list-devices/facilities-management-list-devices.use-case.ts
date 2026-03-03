import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CardReader } from 'src/modules/core/card-readers/entities/card-reader.entity';
import { ListCardReadersUseCase } from 'src/modules/core/card-readers/use-cases/list-card-readers/list-card-readers.use-case';
import { Gateway } from 'src/modules/core/gateways/entities/gateway.entity';
import { ListGatewaysUseCase } from 'src/modules/core/gateways/use-cases/list-gateways/list-gateways.use-case';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { ListLocksUseCase } from 'src/modules/core/locks/use-cases/list-locks/list-locks.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { FacilitiesManagementListDevicesDto } from './facilities-management-list-devices.dto';

export interface FacilitiesManagementListDevicesData {
  locks: CommonListResponseDto<Lock>;
  gateways: CommonListResponseDto<Gateway>;
  cardReaders: CommonListResponseDto<CardReader>;
}

@Injectable({ scope: Scope.REQUEST })
export class FacilitiesManagementListDevicesUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listLocksUseCase: ListLocksUseCase,
    private readonly listGatewaysUseCase: ListGatewaysUseCase,
    private readonly listCardReadersUseCase: ListCardReadersUseCase,
  ) {}

  async execute(
    dto: FacilitiesManagementListDevicesDto,
  ): Promise<CommonSingleResponseDto<FacilitiesManagementListDevicesData>> {
    const { page = 1, limit = 10, sort, order, includeDeleted } = dto;

    const [locks, gateways, cardReaders] = await Promise.all([
      this.listLocksUseCase.execute({
        page,
        limit,
        sort,
        order,
      } as any),
      this.listGatewaysUseCase.execute({
        page,
        limit,
        sort,
        order,
        includeDeleted,
      } as any),
      this.listCardReadersUseCase.execute({
        page,
        limit,
        sort,
        order,
        includeDeleted,
      } as any),
    ]);

    return {
      data: {
        locks,
        gateways,
        cardReaders,
      },
    };
  }
}
