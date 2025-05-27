import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetPermissionListDto } from './get-permission-list.dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetPermissionListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getPermissionListDto: GetPermissionListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getPermissionListDto;

      // REPOSITORY

      const permissionRepository: Repository<Permission> =
        await this.tenantRepositoryService.getRepository(Permission);

      // QUERY BUILDER

      const queryBuilder =
        permissionRepository.createQueryBuilder('Permission');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Permission.id IN (:...ids)', { ids });
      }
      if (isActive) {
        queryBuilder.andWhere('Permission.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Permission.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Permission.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Permission.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Permission.id')) {
          queryBuilder.addSelect('Permission.id');
        }

        if (
          !selectedFields.includes(`Permission.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Permission.${sort}`);
        }
      } else {
        queryBuilder.select('Permission');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Permission.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`Permission.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data: data,
        pagination: {
          resource: 'permission',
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
