import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { GetLockListDto } from './get-lock-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Lock } from '../../entities/lock.entity';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetLockListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getLockListDto: GetLockListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        types,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getLockListDto;

      // REPOSITORY

      const lockRepository: Repository<Lock> =
        await this.tenantRepositoryService.getRepository(Lock);

      // QUERY BUILDER

      const queryBuilder = lockRepository.createQueryBuilder('Lock');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Lock.id IN (:...ids)', { ids });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('Lock.type IN (:...types)', { types });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Lock.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Lock.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Lock.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Lock.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Lock.id')) {
          queryBuilder.addSelect('Lock.id');
        }

        if (
          !selectedFields.includes(`Lock.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Lock.${sort}`);
        }
      } else {
        queryBuilder.select('Lock');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Lock.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`Lock.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'lock',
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
