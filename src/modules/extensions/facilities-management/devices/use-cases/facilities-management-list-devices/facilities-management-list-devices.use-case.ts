import { Injectable, Scope } from '@nestjs/common';
import { CardReader } from 'src/modules/core/facilities/card-readers/entities/card-reader.entity';
import { ListCardReadersUseCase } from 'src/modules/core/facilities/card-readers/use-cases/list-card-readers/list-card-readers.use-case';
import { Gateway } from 'src/modules/core/facilities/gateways/entities/gateway.entity';
import { ListGatewaysUseCase } from 'src/modules/core/facilities/gateways/use-cases/list-gateways/list-gateways.use-case';
import { Lock } from 'src/modules/core/facilities/locks/entities/lock.entity';
import { ListLocksUseCase } from 'src/modules/core/facilities/locks/use-cases/list-locks/list-locks.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

export interface FacilitiesManagementListDevicesData {
  locks: CommonListResponseDto<Lock>;
  gateways: CommonListResponseDto<Gateway>;
  cardReaders: CommonListResponseDto<CardReader>;
}

@Injectable({ scope: Scope.REQUEST })
export class FacilitiesManagementListDevicesUseCase {
  constructor(
    private readonly listLocksUseCase: ListLocksUseCase,
    private readonly listGatewaysUseCase: ListGatewaysUseCase,
    private readonly listCardReadersUseCase: ListCardReadersUseCase,
  ) {}

  async execute(): Promise<
    CommonSingleResponseDto<FacilitiesManagementListDevicesData>
  > {
    const [locks, gateways, cardReaders] = await Promise.all([
      this.listLocksUseCase.execute({ page: 1, limit: -1 } as any),
      this.listGatewaysUseCase.execute({
        page: 1,
        limit: -1,
        includeDeleted: false,
      } as any),
      this.listCardReadersUseCase.execute({
        page: 1,
        limit: -1,
        includeDeleted: false,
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
