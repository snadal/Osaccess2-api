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

import { Sheduler } from '../../entities/shedulers.entity';
import { ListShedulersDto } from './list-shedulers.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListShedulersUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listShedulersDto: ListShedulersDto,
  ): Promise<CommonListResponseDto<Sheduler>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      names,
      extensions,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listShedulersDto;

    // REPOSITORY

    const shedulerRepository: Repository<Sheduler> =
      await this.repositoryService.getRepository(Sheduler);

    // BUILD QUERY

    const queryBuilder = shedulerRepository.createQueryBuilder('sheduler');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('sheduler.id IN (:...ids)', { ids });
    }

    if (names?.length > 0) {
      queryBuilder.andWhere('sheduler.name IN (:...names)', { names });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('sheduler.extension IN (:...extensions)', {
        extensions,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'sheduler',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: shedulerRepository,
      alias: 'sheduler',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: shedulerRepository,
      alias: 'sheduler',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: shedulerRepository,
      alias: 'sheduler',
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

    const [shedulers, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Sheduler>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<Sheduler>({
      data: shedulers,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
