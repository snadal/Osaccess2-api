import { Injectable, Scope, NotFoundException, Inject } from '@nestjs/common';
import { GetLockSlotListDto } from './get-lock-slot-list.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotListUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getLockSlotListDto: GetLockSlotListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        lockIds,
        zoneIds,
        spacesIds,
        subSpacesIds,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getLockSlotListDto;

      // REPOSITORY

      const lockSlotListRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      // QUERY BUILDER

      const queryBuilder =
        lockSlotListRepository.createQueryBuilder('LockSlot');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('LockSlot.id IN (:...ids)', { ids });
      }

      if (lockIds?.length > 0) {
        queryBuilder.andWhere('LockSlot.lockId IN (:...lockIds)', { lockIds });
      }

      if (subSpacesIds?.length > 0) {
        queryBuilder.andWhere('LockSlot.subSpaceId IN (:...subSpacesIds)', {
          subSpacesIds,
        });
      }

      if (isActive) {
        queryBuilder.andWhere('LockSlot.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('LockSlot.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('LockSlot.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `LockSlot.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('LockSlot.id')) {
          queryBuilder.addSelect('LockSlot.id');
        }

        if (
          !selectedFields.includes(`LockSlot.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`LockSlot.${sort}`);
        }
      } else {
        queryBuilder.select('LockSlot');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`LockSlot.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`LockSlot.${sort}`, order);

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

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // OUTPUT VALIDATION

      if (ids?.length > 0) {
        const foundIds = data.map(item => item.id);
        const missingIds = ids.filter(id => !foundIds.includes(id));

        if (missingIds.length > 0) {
          throw new NotFoundException(
            `Some lock slots were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested. ${this.request.requestId}`,
          );
        }
      }

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'lockSlot',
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
