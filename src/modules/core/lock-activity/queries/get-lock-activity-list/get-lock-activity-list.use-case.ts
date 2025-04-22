import { Injectable, Scope, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { LockActivity } from '../../entities/lock-activity.entity';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetLockActivityListDto } from './get-lock-activity-list.dto';


@Injectable({ scope: Scope.REQUEST })
export class GetLockActivityListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getLockActivityListDto: GetLockActivityListDto): Promise<any> {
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
    } = getLockActivityListDto;

    const repository: Repository<LockActivity> =
      await this.tenantRepositoryService.getRepository(LockActivity);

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
      queryBuilder.andWhere('activity.lockSlotId IN (:...lockSlotIds)', { lockSlotIds });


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
