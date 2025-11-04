import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse } from 'src/shared/common/utils/build-list-response.util';
import { RepositoryUtils } from 'src/shared/common/utils/repository.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils/validation.util';
import { Repository } from 'typeorm';

import { HttpLog } from '../../entities/http-log.entity';
import { ListHttpLogsDto } from './list-http-logs.dto';

@Injectable()
export class ListHttpLogsUseCase {
  constructor(
    @InjectRepository(HttpLog)
    private readonly httpLogRepository: Repository<HttpLog>,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listHttpLogsDto: ListHttpLogsDto,
  ): Promise<CommonListResponseDto<HttpLog>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeSensitiveFields,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listHttpLogsDto;

    // BUILD QUERY
    const queryBuilder = this.httpLogRepository.createQueryBuilder('httpLog');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('httpLog.id IN (:...ids)', { ids });
    }

    // INCLUDE DELETED RECORDS
    // HttpLogs don't have isActive field, so we don't filter by it
    // All logs are always included unless explicitly filtered by other criteria

    // FIELD SELECTION
    if (fields?.length > 0) {
      // Validate that all requested fields exist in the entity
      const validFields = ValidationUtils.validateEntityFields(
        this.httpLogRepository,
        fields,
        'HttpLog',
      );

      const selectedFields = validFields.map(field => `httpLog.${field}`);
      queryBuilder.select(selectedFields);

      if (!selectedFields.includes('httpLog.id')) {
        queryBuilder.addSelect('httpLog.id');
      }
    } else {
      queryBuilder.select('httpLog');
    }

    // INCLUDE SENSITIVE FIELDS
    if (includeSensitiveFields) {
      const sensitiveFields = ['requestBody', 'responseBody', 'queryParams']; // Define per entity

      // Validate and filter sensitive fields using ValidationUtils
      const validSensitiveFields =
        ValidationUtils.validateEntitySensitiveFields(
          this.httpLogRepository,
          sensitiveFields,
          'HttpLog',
        );

      if (validSensitiveFields.length > 0) {
        queryBuilder.addSelect(
          validSensitiveFields.map(field => `httpLog.${field}`),
        );
      }
    }

    // INCLUDE RELATIONS
    if (includeRelations?.length > 0) {
      const validIncludeRelations = ValidationUtils.validateEntityRelations(
        this.httpLogRepository,
        includeRelations,
        'HttpLog',
      );
      for (const relation of validIncludeRelations) {
        queryBuilder.leftJoinAndSelect(`httpLog.${relation}`, relation);
      }
    }

    // SORTING & ORDERING
    const validatedSortField = ValidationUtils.validateEntitySortField(
      this.httpLogRepository,
      sort,
      'HttpLog',
    );
    queryBuilder.orderBy(`httpLog.${validatedSortField}`, order);

    // PAGINATION
    if (limit > 0) {
      const offset = (page - 1) * limit;
      queryBuilder.skip(offset).take(limit);
    }
    if (limit === 0) {
      queryBuilder.take(0);
    }

    // EXECUTE QUERIES

    const [httpLogs, total] = await RepositoryUtils.list<HttpLog>(
      queryBuilder,
      'http-log',
      this.logger,
    );

    // BUILD RESPONSE
    return buildListResponse({
      data: httpLogs,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
