import { Injectable, Scope } from '@nestjs/common';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { GetKeyListDto } from './get-key-list.dto';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetKeyListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getKeyListDto: GetKeyListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        types,
        isOperative,
        userIds,
        permissionIds,
        methodIds,
        spacesIds,
        subSpacesIds,
        lockSlotIds,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getKeyListDto;

      // REPOSITORY

      const keyRepository: Repository<Key> =
        await this.tenantRepositoryService.getRepository(Key);

      // QUERY BUILDER

      const queryBuilder = keyRepository.createQueryBuilder('Key');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Key.id IN (:...ids)', { ids });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Key.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Key.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Key.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Key.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Key.id')) {
          queryBuilder.addSelect('Key.id');
        }

        if (
          !selectedFields.includes(`Key.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Key.${sort}`);
        }
      } else {
        queryBuilder.select('Key');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Key.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`Key.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'key',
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
