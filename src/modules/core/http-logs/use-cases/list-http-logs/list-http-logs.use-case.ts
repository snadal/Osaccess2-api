import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse } from 'src/shared/common/utils/build-list-response.util';
import { RepositoryUtils } from 'src/shared/common/utils/repository.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { HttpLog } from '../../entities/http-log.entity';
import { ListHttpLogsDto } from './list-http-logs.dto';

/** List endpoint omits these by default to keep response size safe (avoid RangeError on JSON.stringify) */
const HEAVY_FIELDS: readonly string[] = ['responseBody'];

/** Fields that are considered sensitive (privacy concern) */
const SENSITIVE_FIELDS: readonly string[] = [
  'queryParams',
  'requestBody',
  'ipAddress',
  'userAgent',
];

const LIST_BASE_FIELDS: readonly string[] = [
  'id',
  'createdAt',
  'traceId',
  'userId',
  'direction',
  'access-credential',
  'url',
  'statusCode',
  'errorMessage',
  'responseTime',
];

@Injectable({ scope: Scope.REQUEST })
export class ListHttpLogsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listHttpLogsDto: ListHttpLogsDto,
  ): Promise<CommonListResponseDto<HttpLog>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      createdAtStart,
      createdAtEnd,
      statusCodeRanges,
      traceId,
      includeSensitiveFields,
      includeHeavyFields,
      fields,
      includeRelations,
      page = 1,
      limit: rawLimit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listHttpLogsDto;

    const limit = (() => {
      const n = Number(rawLimit);
      if (!Number.isFinite(n) || n < 0) {
        return 20;
      }
      if (n === -1) {
        return 100;
      }
      if (n === 0 || n > 1000) {
        return 20;
      }
      return n;
    })();
    const pageNum =
      Number.isFinite(Number(page)) && Number(page) >= 1 ? Number(page) : 1;

    // REPOSITORY

    const httpLogRepository: Repository<HttpLog> =
      await this.repositoryService.getRepository(HttpLog);

    // BUILD QUERY
    const queryBuilder = httpLogRepository.createQueryBuilder('httpLog');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('httpLog.id IN (:...ids)', { ids });
    }

    if (traceId?.trim()) {
      queryBuilder.andWhere('httpLog.traceId = :traceId', {
        traceId: traceId.trim(),
      });
    }

    if (createdAtStart) {
      queryBuilder.andWhere('httpLog.createdAt >= :createdAtStart', {
        createdAtStart,
      });
    }
    if (createdAtEnd) {
      queryBuilder.andWhere('httpLog.createdAt <= :createdAtEnd', {
        createdAtEnd,
      });
    }

    if (statusCodeRanges?.length > 0) {
      const ranges: Array<{ min: number; max: number }> = [];
      for (const range of statusCodeRanges) {
        switch (range) {
          case '2XX':
            ranges.push({ min: 200, max: 299 });
            break;
          case '3XX':
            ranges.push({ min: 300, max: 399 });
            break;
          case '4XX':
            ranges.push({ min: 400, max: 499 });
            break;
          case '5XX':
            ranges.push({ min: 500, max: 599 });
            break;
        }
      }
      if (ranges.length > 0) {
        queryBuilder.andWhere(
          ranges
            .map(
              (_, i) =>
                `(httpLog.statusCode >= :min${i} AND httpLog.statusCode <= :max${i})`,
            )
            .join(' OR '),
          Object.fromEntries(
            ranges.flatMap((r, i) => [
              [`min${i}`, r.min],
              [`max${i}`, r.max],
            ]),
          ),
        );
      }
    }

    // INCLUDE DELETED RECORDS
    // HttpLogs don't have isActive field, so we don't filter by it
    // All logs are always included unless explicitly filtered by other criteria

    // FIELD SELECTION
    // Default: select base fields (no sensitive, no heavy)
    // - includeSensitiveFields: adds queryParams, requestBody
    // - includeHeavyFields: adds responseBody (requires explicit opt-in)
    if (fields?.length > 0) {
      const validFields = RepositoryUtils.validateEntityFields(
        httpLogRepository,
        fields,
      );
      const selectedFields = validFields.map(field => `httpLog.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('httpLog.id')) {
        queryBuilder.addSelect('httpLog.id');
      }
    } else {
      let selectedFields = [...LIST_BASE_FIELDS];
      if (includeSensitiveFields === true) {
        selectedFields = [...selectedFields, ...SENSITIVE_FIELDS];
      }
      if (includeHeavyFields === true) {
        selectedFields = [...selectedFields, ...HEAVY_FIELDS];
      }
      queryBuilder.select(selectedFields.map(f => `httpLog.${f}`));
    }

    // INCLUDE RELATIONS
    if (includeRelations?.length > 0) {
      const validIncludeRelations = RepositoryUtils.validateEntityRelations(
        httpLogRepository,
        includeRelations,
      );
      for (const relation of validIncludeRelations) {
        queryBuilder.leftJoinAndSelect(`httpLog.${relation}`, relation);
      }
    }

    // SORTING & ORDERING
    const validatedSortField = RepositoryUtils.validateEntitySortField(
      httpLogRepository,
      sort,
    );
    queryBuilder.orderBy(`httpLog.${validatedSortField}`, order);

    // PAGINATION (limit -1 treated as 100; invalid page/limit fallback to safe defaults)
    RepositoryUtils.applyPagination({
      queryBuilder,
      page: pageNum,
      limit,
    });

    // EXECUTE QUERIES

    const [httpLogs, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<HttpLog>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE
    return buildListResponse<HttpLog>({
      data: httpLogs,
      total,
      page: pageNum,
      limit,
      sort,
      order,
    });
  }
}
