import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetMethodListDto } from './get-method-list.dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getMethodListDto: GetMethodListDto): Promise<any> {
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
      } = getMethodListDto;

      // REPOSITORY

      const methodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

      // QUERY BUILDER

      const queryBuilder = methodRepository.createQueryBuilder('Method');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Method.id IN (:...ids)', { ids });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('Method.type IN (:...types)', { types });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Method.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Method.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Method.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Method.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Method.id')) {
          queryBuilder.addSelect('Method.id');
        }

        if (
          !selectedFields.includes(`Method.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Method.${sort}`);
        }
      } else {
        queryBuilder.select('Method');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Method.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`Method.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'method',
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
