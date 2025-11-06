import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils/repository.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils/validation.util';
import { Repository } from 'typeorm';

import { HttpLog } from '../../entities/http-log.entity';
import { GetHttpLogDto } from './get-http-log.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetHttpLogUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getHttpLogDto: GetHttpLogDto,
  ): Promise<CommonSingleResponseDto<HttpLog>> {
    // INPUT DESTRUCTURING

    const { id, traceId, includeSensitiveFields, fields, includeRelations } =
      getHttpLogDto;

    // INPUT VALIDATION

    // At least one identifier must be provided
    if (!id && !traceId) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or traceId.',
      );
    }

    // REPOSITORY

    const httpLogRepository: Repository<HttpLog> =
      await this.repositoryService.getRepository(HttpLog);

    // BUILD QUERY

    const queryBuilder = httpLogRepository.createQueryBuilder('httpLog');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('httpLog.id = :id', { id });
    } else if (traceId) {
      queryBuilder.where('httpLog.traceId = :traceId', { traceId });
    }

    // INCLUDE DELETED RECORDS
    // HttpLogs don't have isActive field, so we don't filter by it
    // All logs are always included unless explicitly filtered by other criteria

    // FIELD SELECTION

    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `httpLog.${field}`);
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
      const validSensitiveFields =
        ValidationUtils.validateEntitySensitiveFields(
          httpLogRepository,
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
        httpLogRepository,
        includeRelations,
        'HttpLog',
      );
      for (const relation of validIncludeRelations) {
        queryBuilder.leftJoinAndSelect(`httpLog.${relation}`, relation);
      }
    }

    // EXECUTE QUERY

    const httpLog = await RepositoryUtils.get<HttpLog>({
      queryBuilder,
      entityName: 'http-log',
      logger: this.logger,
    });

    if (!httpLog) {
      throw new NotFoundException(
        `HttpLog with ID ${id ? `ID ${id}` : `Trace ID ${traceId}`} not found.`,
      );
    }

    // RESPONSE

    return { data: httpLog };
  }
}
