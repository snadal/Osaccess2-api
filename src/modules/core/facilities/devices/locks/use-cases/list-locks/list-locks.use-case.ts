import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LocksReconcileOnListThrottleService } from 'src/modules/core/facilities/devices/locks/services/locks-reconcile-on-list-throttle.service';
import { ReconcileLocksWithOmnilockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/reconcile-locks-with-omnilock/reconcile-locks-with-omnilock.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ListLocksDto } from './list-locks.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListLocksUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly requestContext: RequestContextService,
    private readonly reconcileLocksWithOmnilockUseCase: ReconcileLocksWithOmnilockUseCase,
    private readonly locksReconcileOnListThrottleService: LocksReconcileOnListThrottleService,
  ) {}

  async execute(
    listLocksDto: ListLocksDto,
  ): Promise<CommonListResponseDto<Lock>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      lockSlotIds,
      externalIds,
      types,
      fields,
      include,
      createdAtStart,
      createdAtEnd,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
      limit = 10,
      page = 1,
    } = listLocksDto;

    // TEMPORARY — feature/344 reconcile-on-list (always on until removed in code)
    // Remove after cleanup release: see docs/features/FEATURE_344_LOCKS_RECONCILE_WITH_OMNILOCK.md § Retirada
    await this.maybeReconcileWithOmnilock();

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // BUILD QUERY

    const queryBuilder = lockRepository.createQueryBuilder('Lock');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('Lock.id IN (:...ids)', { ids });
    }

    if (externalIds?.length > 0) {
      queryBuilder.andWhere('Lock.externalId IN (:...externalIds)', {
        externalIds,
      });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('Lock.type IN (:...types)', { types });
    }

    if (lockSlotIds?.length > 0) {
      queryBuilder.andWhere(
        `Lock.id IN (
          SELECT ls.lock_id FROM lock_slot ls
          WHERE ls.id IN (:...lockSlotFilterIds)
            AND ls.lock_id IS NOT NULL
            AND ls.is_active = true
        )`,
        { lockSlotFilterIds: lockSlotIds },
      );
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

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'Lock',
      includeDeleted: false,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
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

    const [locks, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Lock>({
        queryBuilder,
        logger: this.logger,
      });

    // OUTPUT VALIDATION

    if (ids?.length > 0) {
      const foundIds = locks.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some locks were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<Lock>({
      data: locks,
      total,
      page,
      limit,
      sort,
      order,
    });
  }

  private async maybeReconcileWithOmnilock(): Promise<void> {
    const tenantKey = this.requestContext.tenantId ?? '_unknown';
    if (!this.locksReconcileOnListThrottleService.shouldRun(tenantKey)) {
      return;
    }

    try {
      await this.reconcileLocksWithOmnilockUseCase.execute({ dryRun: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown reconcile error.';
      this.logger.warn(
        'ListLocksUseCase',
        `TEMPORARY reconcile-on-list failed (list continues): ${message}`,
      );
    }
  }
}
