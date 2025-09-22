import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserListDto } from './get-user-list.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/enum.constant';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class GetUserListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getUserListDto: GetUserListDto,
  ): Promise<{ data: User[]; pagination: CommonPaginationResponseDto }> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        roles,
        extensions,
        isActive = true,
        fields,
        include,
        hasOwnPermissionsOnly,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getUserListDto;

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // QUERY BUILDER

      const queryBuilder = userRepository.createQueryBuilder('User');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('User.id IN (:...ids)', { ids });
      }

      if (roles?.length > 0) {
        queryBuilder.andWhere('User.role IN (:...roles)', { roles });
      }

      if (extensions?.length > 0) {
        queryBuilder.andWhere('User.extension IN (:...extensions)', {
          extensions,
        });
      }

      if (isActive) {
        queryBuilder.andWhere('User.isActive = :isActive', { isActive });
      }

      if (
        hasOwnPermissionsOnly &&
        include?.includes(USER_ENTITY_INCLUDE_ENUM.OWN_PERMISSIONS)
      ) {
        queryBuilder.innerJoin(
          'User.ownPermissions',
          'filterOwnPermissions',
          'filterOwnPermissions.isActive = :isActive',
          { isActive: true },
        );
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
          queryBuilder.leftJoinAndSelect(
            `User.${relation}`,
            relation,
            `${relation}.isActive = :isActive`,
            { isActive: true },
          );

          // Si la relación es ownPermissions, incluir métodos activos y sus keys
          if (relation === USER_ENTITY_INCLUDE_ENUM.OWN_PERMISSIONS) {
            queryBuilder.leftJoinAndSelect(
              `${relation}.methods`,
              'permissionMethods',
              'permissionMethods.isActive = :isActive',
              { isActive: true },
            );
            queryBuilder.leftJoinAndSelect(
              'permissionMethods.keys',
              'methodKeys',
            );
          }

          // Si la relación es createdPermissions, incluir métodos activos y sus keys
          if (relation === USER_ENTITY_INCLUDE_ENUM.CREATED_PERMISSIONS) {
            queryBuilder.leftJoinAndSelect(
              `${relation}.methods`,
              'createdPermissionMethods',
              'createdPermissionMethods.isActive = :isActive',
              { isActive: true },
            );
            queryBuilder.leftJoinAndSelect(
              'createdPermissionMethods.keys',
              'createdMethodKeys',
            );
          }
        }
      }

      // SORTING

      queryBuilder.orderBy(`User.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      const take = limit > 0 ? limit : undefined;
      queryBuilder.skip(skip).take(take);

      // QUERY EXECUTION

      let [data, total] = await queryBuilder.getManyAndCount();

      // VALIDATION

      if (ids?.length > 0) {
        const foundIds = data.map(item => item.id);
        const missingIds = ids.filter(id => !foundIds.includes(id));
        if (missingIds.length > 0) {
          throw new Error(`Users not found: ${missingIds.join(', ')}`);
        }
      }

      // HIDE MASTER USERS

      const masterUsers = data.filter(
        user => user.role === USER_ENTITY_ROLE_ENUM.MASTER,
      );

      if (masterUsers.length > 0) {
        const masterUserIds = masterUsers.map(user => user.id);
        data = data.filter(user => !masterUserIds.includes(user.id));
        total -= masterUsers.length;
      }

      // RESPONSE

      return {
        data,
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
