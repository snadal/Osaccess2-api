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
import { ListAccessSchedulersDto } from './list-access-schedulers.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListAccessSchedulersUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listAccessSchedulersDto: ListAccessSchedulersDto,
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
    } = listAccessSchedulersDto;

    // REPOSITORY

    const accessSchedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // BUILD QUERY

    const queryBuilder =
      accessSchedulerRepository.createQueryBuilder('accessScheduler');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('accessScheduler.id IN (:...ids)', { ids });
    }

    if (names?.length > 0) {
      queryBuilder.andWhere('accessScheduler.name IN (:...names)', { names });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('accessScheduler.extension IN (:...extensions)', {
        extensions,
      });
    }

    if (search?.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere('LOWER(accessScheduler.name) LIKE :q', { q });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessScheduler',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessSchedulerRepository,
      alias: 'accessScheduler',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessSchedulerRepository,
      alias: 'accessScheduler',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: accessSchedulerRepository,
      alias: 'accessScheduler',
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

    const [accessSchedulers, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessScheduler>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<AccessScheduler>({
      data: accessSchedulers,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
