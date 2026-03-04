import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../entities/key.entity';
import { ListKeysDto } from './list-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListKeysUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(listKeysDto: ListKeysDto): Promise<CommonListResponseDto<Key>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      types,
      extensions,
      isRecorded,
      //userIds,
      //permissionIds,
      methodIds,
      lockSlotIds,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listKeysDto;

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // BUILD QUERY

    const queryBuilder = keyRepository.createQueryBuilder('key');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('key.id IN (:...ids)', { ids });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('key.type IN (:...types)', { types });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('key.extension IN (:...extensions)', {
        extensions,
      });
    }

    if (isRecorded !== undefined) {
      queryBuilder.andWhere('key.isRecorded = :isRecorded', {
        isRecorded,
      });
    }

    if (methodIds?.length > 0) {
      queryBuilder.andWhere('key.methodId IN (:...methodIds)', {
        methodIds,
      });
    }

    if (lockSlotIds?.length > 0) {
      queryBuilder.andWhere('key.lockSlotId IN (:...lockSlotIds)', {
        lockSlotIds,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'key',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: keyRepository,
      alias: 'key',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['raw']; // Define per entity
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: keyRepository,
        alias: 'key',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: keyRepository,
      alias: 'key',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: keyRepository,
      alias: 'key',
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

    const [keys, total] = await RepositoryUtils.getEntitiesByQueryBuilder<Key>({
      queryBuilder,
      logger: this.logger,
    });

    // VALIDATION

    if (ids?.length > 0) {
      const foundIds = keys.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some keys were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<Key>({
      data: keys,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
