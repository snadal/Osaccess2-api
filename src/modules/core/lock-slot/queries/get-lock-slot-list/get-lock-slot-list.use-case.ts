import { Injectable, Scope } from '@nestjs/common';
import { GetLockSlotListDto } from './get-lock-slot-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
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
        await this.tenantRepositoryService.getRepository(LockSlot);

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

      if (isActive !== undefined) {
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

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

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
