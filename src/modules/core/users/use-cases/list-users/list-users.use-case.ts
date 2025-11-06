import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersDto } from 'src/modules/core/users/use-cases/list-users/list-users.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class ListUsersUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listUsersDto: ListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      roles,
      extensions,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listUsersDto;

    // REPOSITORY
    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // BUILD QUERY
    const queryBuilder = userRepository.createQueryBuilder('user');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('user.id IN (:...ids)', { ids });
    }

    if (roles?.length > 0) {
      queryBuilder.andWhere('user.role IN (:...roles)', { roles });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('user.extension IN (:...extensions)', {
        extensions,
      });
    }

    // INCLUDE DELETED RECORDS
    if (includeDeleted !== true) {
      queryBuilder.andWhere('user.isActive = :isActive', {
        isActive: true,
      });
    }

    // FIELD SELECTION
    if (fields?.length > 0) {
      // Validate that all requested fields exist in the entity
      const validFields = ValidationUtils.validateEntityFields(
        userRepository,
        fields,
        'User',
      );

      const selectedFields = validFields.map(field => `user.${field}`);
      queryBuilder.select(selectedFields);

      if (!selectedFields.includes('user.id')) {
        queryBuilder.addSelect('user.id');
      }
    } else {
      queryBuilder.select('user');
    }

    // INCLUDE SENSITIVE FIELDS
    if (includeSensitiveFields) {
      const sensitiveFields = ['password']; // Define per entity

      // Validate and filter sensitive fields using ValidationUtils
      const validSensitiveFields =
        ValidationUtils.validateEntitySensitiveFields(
          userRepository,
          sensitiveFields,
          'User',
        );

      if (validSensitiveFields.length > 0) {
        queryBuilder.addSelect(
          validSensitiveFields.map(field => `user.${field}`),
        );
      }
    }

    // INCLUDE RELATIONS
    if (includeRelations?.length > 0) {
      const validIncludeRelations = ValidationUtils.validateEntityRelations(
        userRepository,
        includeRelations,
        'User',
      );
      for (const relation of validIncludeRelations) {
        queryBuilder.leftJoinAndSelect(`user.${relation}`, relation);
      }
    }

    // SORTING & ORDERING
    const validatedSortField = ValidationUtils.validateEntitySortField(
      userRepository,
      sort,
      'User',
    );
    queryBuilder.orderBy(`user.${validatedSortField}`, order);

    // PAGINATION
    if (limit > 0) {
      const offset = (page - 1) * limit;
      queryBuilder.skip(offset).take(limit);
    }
    if (limit === 0) {
      queryBuilder.take(0);
    }

    // EXECUTE QUERIES

    const [users, total] = await RepositoryUtils.list<User>({
      queryBuilder,
      entityName: 'User',
      logger: this.logger,
    });

    // BUILD RESPONSE
    return buildListResponse<User>({
      data: users,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
