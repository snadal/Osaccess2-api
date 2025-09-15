import { Injectable, Scope, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { LockSlotActivity } from '../../entities/lock-slot-activity.entity';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetLockSlotActivityListDto } from './get-lock-slot-activity-list.dto';
import {
  COMMON_PAGINATION_SORT_ENUM,
  KEY_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_ENTITY_FIELDS_ENUM,
} from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { GetKeyListUseCase } from 'src/modules/core/key/queries/get-key-list/get-key-list.user-case';
import { GetLockSlotListUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list/get-lock-slot-list.use-case';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { Key } from 'src/modules/core/key/entities/key.entity';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotActivityListUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getKeyListUseCase: GetKeyListUseCase,
    private readonly getLockSlotListUseCase: GetLockSlotListUseCase,
  ) {}

  async execute(
    getLockSlotActivityListDto: GetLockSlotActivityListDto,
  ): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        createdAtStart,
        createdAtEnd,
        success,
        zoneIds,
        spacesIds,
        subSpacesIds,
        lockSlotIds,
        lockIds,
        userIds,
        permissionIds,
        methodIds,
        keyIds,
        isActive,
        fields,
        include,
        includeNestedChildren,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getLockSlotActivityListDto;

      // REPOSITORY

      const lockSlotActivityRepository: Repository<LockSlotActivity> =
        await this.repositoryService.getRepository(LockSlotActivity);

      // QUERY BUILDER

      const queryBuilder =
        lockSlotActivityRepository.createQueryBuilder('LockSlotActivity');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('LockSlotActivity.id IN (:...ids)', { ids });
      }

      if (
        [lockSlotIds, zoneIds, spacesIds, subSpacesIds].some(
          arr => arr?.length > 0,
        )
      ) {
        const lockSlotList = await this.getLockSlotListUseCase.execute({
          ids: lockSlotIds,
          zoneIds,
          spacesIds,
          subSpacesIds,
        });

        const consultedLockIds = lockSlotList?.data
          ?.filter((lockSlot: LockSlot) => lockSlot?.lockId)
          ?.map((lockSlot: LockSlot) => lockSlot.lockId);

        if (consultedLockIds?.length) {
          queryBuilder.andWhere(
            'LockSlotActivity.lockId IN (:...consultedLockIds)',
            {
              consultedLockIds,
            },
          );
        }
      }

      if (lockIds?.length > 0) {
        queryBuilder.andWhere('LockSlotActivity.lockId IN (:...lockIds)', {
          lockIds,
        });
      }

      if ([userIds, permissionIds, methodIds].some(arr => arr?.length > 0)) {
        const keyList = await this.getKeyListUseCase.execute({
          ids: keyIds,
          userIds,
          permissionIds,
          methodIds,
          fields: [KEY_ENTITY_FIELDS_ENUM.ID],
        });

        const consultedKeyIds = keyList?.data?.map((key: Key) => key.id);

        if (consultedKeyIds?.length) {
          queryBuilder.andWhere(
            'LockSlotActivity.keyId IN (:...consultedKeyIds)',
            {
              consultedKeyIds,
            },
          );
        }
      }

      if (keyIds?.length)
        queryBuilder.andWhere('LockSlotActivity.keyId IN (:...keyIds)', {
          keyIds,
        });

      if (isActive) {
        queryBuilder.andWhere('LockSlotActivity.isActive = :isActive', {
          isActive,
        });
      }

      if (success)
        queryBuilder.andWhere('LockSlotActivity.success = :success', {
          success,
        });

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

      if (includeNestedChildren) {
        // TODO: Implement nested children
      }

      // SORTING

      queryBuilder.orderBy(`LockSlotActivity.${sort}`, order);

      // PAGINATION
      // If filtering by specific IDs, disable pagination to get all requested IDs
      let skip = 0;
      let take: number;

      const noPagination = limit === 0 || limit === -1;
      const hasIds = Array.isArray(ids) && ids.length > 0;

      if (hasIds || noPagination) {
        // No pagination
        take = hasIds ? ids.length : limit;
      } else {
        // With pagination
        skip = (page - 1) * limit;
        take = limit;
      }

      queryBuilder.skip(skip).take(take);

      // EXECUTION
      const [data, total] = await queryBuilder.getManyAndCount();

      // OUTPUT VALIDATION
      if (ids?.length > 0) {
        const foundIds = data.map(item => item.id);
        const missingIds = ids.filter(id => !foundIds.includes(id));

        if (missingIds.length > 0) {
          throw new NotFoundException(
            `Some lock slot activities were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested`,
          );
        }
      }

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
    } catch (error) {
      throw error;
    }
  }
}
