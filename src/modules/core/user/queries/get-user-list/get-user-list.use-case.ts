import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserListDto } from './get-user-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetUserListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getUserListDto: GetUserListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        roles,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getUserListDto;

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      // QUERY BUILDER

      const queryBuilder = userRepository.createQueryBuilder('User');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('User.id IN (:...ids)', { ids });
      }

      if (roles?.length > 0) {
        queryBuilder.andWhere('User.role IN (:...roles)', { roles });
      }

      if (isActive) {
        queryBuilder.andWhere('User.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('User.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('User.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `User.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('User.id')) {
          queryBuilder.addSelect('User.id');
        }

        if (
          !selectedFields.includes(`User.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`User.${sort}`);
        }
      } else {
        queryBuilder.select('User');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`User.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`User.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data: data,
        pagination: {
          resource: 'user',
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
