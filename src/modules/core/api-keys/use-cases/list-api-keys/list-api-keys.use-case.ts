import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ApiKey } from 'src/modules/core/api-keys/entities/api-keys.entity';
import { ListApiKeysDto } from 'src/modules/core/api-keys/use-cases/list-api-keys/list-api-keys.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class ListApiKeysUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listApiKeysDto: ListApiKeysDto,
  ): Promise<CommonListResponseDto<ApiKey>> {
    // INPUT DESTRUCTURING
    const {
      ids,
      name,
      userId,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listApiKeysDto;

    // REPOSITORY
    const apiKeyRepository: Repository<ApiKey> =
      await this.repositoryService.getRepository(ApiKey);

    // BUILD QUERY
    const queryBuilder = apiKeyRepository.createQueryBuilder('apiKey');

    // WHERE CONDITIONS
    if (ids?.length > 0) {
      queryBuilder.andWhere('apiKey.id IN (:...ids)', { ids });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(apiKey.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }
    if (userId) {
      queryBuilder.andWhere('apiKey.userId = :userId', { userId });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'apiKey',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: apiKeyRepository,
      alias: 'apiKey',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: apiKeyRepository,
      alias: 'apiKey',
      relations: includeRelations,
    });

    // SORTING & ORDERING
    RepositoryUtils.applySorting({
      queryBuilder,
      repository: apiKeyRepository,
      alias: 'apiKey',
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
    const [apiKeys, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<ApiKey>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION
    if (ids?.length > 0) {
      const foundIds = apiKeys.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some api keys were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE
    return buildListResponse<ApiKey>({
      data: apiKeys,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
