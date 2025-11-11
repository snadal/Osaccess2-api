import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import { GetLockSlotRecordDto } from './get-lock-slot-record.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotRecordUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getLockSlotRecordDto: GetLockSlotRecordDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord>> {
    // INPUT DESTRUCTURING

    const { id, externalId, includeSensitiveFields, fields, includeRelations } =
      getLockSlotRecordDto;

    // INPUT VALIDATION

    // At least one of id or externalId must be provided
    if (!id && !externalId) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or externalId.',
      );
    }

    // REPOSITORY

    const lockSlotRecordRepository: Repository<LockSlotRecord> =
      await this.repositoryService.getRepository(LockSlotRecord);

    // BUILD QUERY

    const queryBuilder =
      lockSlotRecordRepository.createQueryBuilder('lockSlotRecord');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('lockSlotRecord.id = :id', { id });
    } else if (externalId) {
      queryBuilder.where('lockSlotRecord.externalId = :externalId', {
        externalId,
      });
    }

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: lockSlotRecordRepository,
      alias: 'lockSlotRecord',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['raw']; // Define per entity
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: lockSlotRecordRepository,
        alias: 'lockSlotRecord',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: lockSlotRecordRepository,
      alias: 'lockSlotRecord',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const lockSlotRecord =
      await RepositoryUtils.getEntityByQueryBuilder<LockSlotRecord>({
        queryBuilder,
        logger: this.logger,
      });

    if (!lockSlotRecord) {
      const identifier = id ? `ID ${id}` : `externalId ${externalId}`;
      throw new NotFoundException(
        `Lock slot record with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // REMOVE SENSITIVE DATA FROM RESPONSE

    if (!includeSensitiveFields) {
      delete lockSlotRecord.raw;
    }

    // RESPONSE

    return { data: lockSlotRecord };
  }
}
