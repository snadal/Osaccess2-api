import { Injectable, Scope } from '@nestjs/common';
import {
  ACCESS_KEY_ENTITY_INCLUDE_ENUM,
  AccessKey,
} from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { ListAccessKeysUseCase } from 'src/modules/core/access/access-keys/use-cases/list-access-keys/list-access-keys.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { MonitoringQueuesListAccessKeysDto } from './monitoring-queues-list-access-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class MonitoringQueuesListAccessKeysUseCase {
  constructor(private readonly listAccessKeysUseCase: ListAccessKeysUseCase) {}

  async execute(
    dto: MonitoringQueuesListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    const includeRelations = Array.from(
      new Set([
        ...(dto.includeRelations ?? []),
        ACCESS_KEY_ENTITY_INCLUDE_ENUM.ACCESS_PROVISIONING_TASKS,
      ]),
    );

    return await this.listAccessKeysUseCase.execute({
      ...dto,
      includeRelations,
    });
  }
}
