import { Injectable, Scope } from '@nestjs/common';
import {
  Key,
  KEY_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/keys/entities/key.entity';
import { ListKeysUseCase } from 'src/modules/core/keys/use-cases/list-keys/list-keys.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { MonitoringQueuesListKeysDto } from './monitoring-queues-list-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class MonitoringQueuesListKeysUseCase {
  constructor(private readonly listKeysUseCase: ListKeysUseCase) {}

  async execute(
    dto: MonitoringQueuesListKeysDto,
  ): Promise<CommonListResponseDto<Key>> {
    const includeRelations = Array.from(
      new Set([...(dto.includeRelations ?? []), KEY_ENTITY_INCLUDE_ENUM.JOBS]),
    );

    return await this.listKeysUseCase.execute({
      ...dto,
      includeRelations,
    });
  }
}
