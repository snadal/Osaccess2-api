import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { ListSchedulersDto } from './list-schedulers.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListSchedulersUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listSchedulersDto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<AccessScheduler>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      names,
      extensions,
      includeDeleted,
      fields,
      includeRelations,
      search,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listSchedulersDto;

    // REPOSITORY

    const schedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // BUILD QUERY

    const queryBuilder = schedulerRepository.createQueryBuilder('scheduler');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('scheduler.id IN (:...ids)', { ids });
    }

    if (names?.length > 0) {
      queryBuilder.andWhere('scheduler.name IN (:...names)', { names });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('scheduler.extension IN (:...extensions)', {
        extensions,
      });
    }

    if (search?.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere('LOWER(scheduler.name) LIKE :q', { q });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'scheduler',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: schedulerRepository,
      alias: 'scheduler',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: schedulerRepository,
      alias: 'scheduler',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: schedulerRepository,
      alias: 'scheduler',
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

    const [schedulers, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessScheduler>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<AccessScheduler>({
      data: schedulers,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
