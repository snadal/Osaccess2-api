import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Method } from '../../entities/method.entity';
import { ListMethodsDto } from './list-methods.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListMethodsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listMethodsDto: ListMethodsDto,
  ): Promise<CommonListResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      types,
      extensions,
      includeDeleted,
      fields,
      include,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listMethodsDto;

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // BUILD QUERY

    const queryBuilder = methodRepository.createQueryBuilder('method');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('method.id IN (:...ids)', { ids });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('method.type IN (:...types)', { types });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('method.extension IN (:...extensions)', {
        extensions,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'method',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: methodRepository,
      alias: 'method',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: methodRepository,
      alias: 'method',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: methodRepository,
      alias: 'method',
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

    const [methods, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Method>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<Method>({
      data: methods,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
