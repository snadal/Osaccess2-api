import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { LockSlotActivity } from '../../entities/lock-slot-activity.entity';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetLockSlotActivityListDto } from './get-lock-slot-activity-list.dto';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotActivityListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(
    getLockSlotActivityListDto: GetLockSlotActivityListDto,
  ): Promise<any> {
    const {
      ids,
      createdAtStart,
      createdAtEnd,
      lockDateStart,
      lockDateEnd,
      recordTypes,
      success,
      keyIds,
      lockSlotIds,
      isActive,
      lockIds,
      fields,
      include,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
      limit = 10,
      page = 1,
    } = getLockSlotActivityListDto;

    // REPOSITORY

    const lockSlotActivityRepository: Repository<LockSlotActivity> =
      await this.tenantRepositoryService.getRepository(LockSlotActivity);

    // QUERY BUILDER

    const queryBuilder =
      lockSlotActivityRepository.createQueryBuilder('LockSlotActivity');

    // FILTERS

    if (ids?.length > 0) {
      queryBuilder.andWhere('LockSlotActivity.id IN (:...ids)', { ids });
    }

    if (lockIds?.length > 0) {
      queryBuilder.andWhere('LockSlotActivity.lockId IN (:...lockIds)', {
        lockIds,
      });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('LockSlotActivity.isActive = :isActive', {
        isActive,
      });
    }

    if (success !== undefined)
      queryBuilder.andWhere('LockSlotActivity.success = :success', {
        success,
      });

    if (keyIds?.length)
      queryBuilder.andWhere('LockSlotActivity.keyId IN (:...keyIds)', {
        keyIds,
      });

    if (lockSlotIds?.length)
      queryBuilder.andWhere(
        'LockSlotActivity.lockSlotId IN (:...lockSlotIds)',
        {
          lockSlotIds,
        },
      );

    // DATE RANGE FILTER

    if (createdAtStart) {
      queryBuilder.andWhere('LockSlotActivity.createdAt >= :createdAtStart', {
        createdAtStart,
      });
    }
    if (createdAtEnd) {
      queryBuilder.andWhere('LockSlotActivity.createdAt <= :createdAtEnd', {
        createdAtEnd,
      });
    }

    // FIELDS

    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `LockSlotActivity.${field}`);
      queryBuilder.select(selectedFields);

      if (!selectedFields.includes('LockSlotActivity.id')) {
        queryBuilder.addSelect('LockSlotActivity.id');
      }

      if (
        !selectedFields.includes(`LockSlotActivity.${sort}`) &&
        sort !== COMMON_PAGINATION_SORT_ENUM.ID
      ) {
        queryBuilder.addSelect(`LockSlotActivity.${sort}`);
      }
    } else {
      queryBuilder.select('LockSlotActivity');
    }

    // RELATIONS

    if (include?.length > 0) {
      for (const relation of include) {
        queryBuilder.leftJoinAndSelect(
          `LockSlotActivity.${relation}`,
          relation,
        );
      }
    }

    // SORTING

    queryBuilder.orderBy(`LockSlotActivity.${sort}`, order);

    // PAGINATION

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // QUERY EXECUTION

    const [data, total] = await queryBuilder.getManyAndCount();

    // RESPONSE

    return {
      data,
      pagination: {
        resource: 'LockSlotActivity',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
