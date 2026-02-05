import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CardReader } from 'src/modules/core/card-readers/entities/card-reader.entity';
import { ListCardReadersDto } from 'src/modules/core/card-readers/use-cases/list-card-readers/list-card-readers.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class ListCardReadersUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listCardReadersDto: ListCardReadersDto,
  ): Promise<CommonListResponseDto<CardReader>> {
    // INPUT DESTRUCTURING
    const {
      ids,
      name,
      mac,
      type,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listCardReadersDto;

    // REPOSITORY
    const cardReaderRepository: Repository<CardReader> =
      await this.repositoryService.getRepository(CardReader);

    // BUILD QUERY
    const queryBuilder = cardReaderRepository.createQueryBuilder('cardReader');

    // WHERE CONDITIONS
    if (ids?.length > 0) {
      queryBuilder.andWhere('cardReader.id IN (:...ids)', { ids });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(cardReader.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }
    if (mac) {
      queryBuilder.andWhere('LOWER(cardReader.mac) LIKE LOWER(:mac)', {
        mac: `%${mac}%`,
      });
    }
    if (type) {
      queryBuilder.andWhere('LOWER(cardReader.type) LIKE LOWER(:type)', {
        type: `%${type}%`,
      });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'cardReader',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: cardReaderRepository,
      alias: 'cardReader',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: cardReaderRepository,
      alias: 'cardReader',
      relations: includeRelations as any[],
    });

    // SORTING & ORDERING
    RepositoryUtils.applySorting({
      queryBuilder,
      repository: cardReaderRepository,
      alias: 'cardReader',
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
    const [cardReaders, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<CardReader>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION
    if (ids?.length > 0) {
      const foundIds = cardReaders.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some card readers were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE
    return buildListResponse<CardReader>({
      data: cardReaders,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
