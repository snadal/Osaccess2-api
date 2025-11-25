import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SystemPermission } from '../../entities/system-permission.entity';
import { ListSystemPermissionsDto } from './list-system-permissions.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListSystemPermissionsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listSystemPermissionsDto: ListSystemPermissionsDto,
  ): Promise<CommonListResponseDto<SystemPermission>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      roles,
      includeDeleted,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listSystemPermissionsDto;

    // REPOSITORY

    const systemPermissionRepository: Repository<SystemPermission> =
      await this.repositoryService.getRepository(SystemPermission);

    // BUILD QUERY

    const queryBuilder = systemPermissionRepository.createQueryBuilder(
      'systemPermission',
    );

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('systemPermission.id IN (:...ids)', { ids });
    }

    if (roles?.length > 0) {
      queryBuilder.andWhere('systemPermission.role IN (:...roles)', { roles });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'systemPermission',
      includeDeleted,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: systemPermissionRepository,
      alias: 'systemPermission',
      sort,
      order,
    });

    // PAGINATION

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    // QUERY EXECUTION

    const [systemPermissions, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<SystemPermission>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION

    if (ids?.length > 0) {
      const foundIds = systemPermissions.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some system permissions were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<SystemPermission>({
      data: systemPermissions,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}

