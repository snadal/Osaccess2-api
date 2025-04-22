import { Injectable, Scope, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { LockSlotActivity } from '../../entities/lock-slot-activity.entity';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetLockSlotActivityListDto } from './get-lock-slot-activity-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotActivityListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(
    getLockSlotActivityListDto: GetLockSlotActivityListDto,
  ): Promise<any> {
    const {
      lockIds,
      createdAtStart,
      createdAtEnd,
      lockDateStart,
      lockDateEnd,
      recordTypes,
      success,
      keyboardPwd,
      username,
      keyIds,
      lockSlotIds,
      page = 1,
      limit = 10,
    } = getLockSlotActivityListDto;

    const repository: Repository<LockSlotActivity> =
      await this.tenantRepositoryService.getRepository(LockSlotActivity);

    const queryBuilder = repository.createQueryBuilder('activity');

    if (success !== undefined)
      queryBuilder.andWhere('activity.success = :success', { success });

    // if (keyboardPwd)
    //   queryBuilder.andWhere('activity.keyboardPwd = :keyboardPwd', { keyboardPwd });

    if (username)
      queryBuilder.andWhere('activity.username = :username', { username });

    if (keyIds?.length)
      queryBuilder.andWhere('activity.keyId IN (:...keyIds)', { keyIds });

    if (lockSlotIds?.length)
      queryBuilder.andWhere('activity.lockSlotId IN (:...lockSlotIds)', {
        lockSlotIds,
      });

    // PAGINACION

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    if (!data.length) {
      throw new NotFoundException('No lock activities found.');
    }

    return {
      data,
      pagination: {
        resource: 'lock activity',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
