import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import {
  applyLockSlotRecordRelations,
  hydrateLockSlotRecordNestedChildren,
} from '../../utils/apply-lock-slot-record-relations';
import { GetLockSlotRecordDto } from './get-lock-slot-record.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotRecordUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getLockSlotRecordDto: GetLockSlotRecordDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord>> {
    const {
      id,
      externalId,
      includeSensitiveFields,
      fields,
      includeRelations,
      includeNestedChildren,
    } = getLockSlotRecordDto;

    if (!id && !externalId) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or externalId.',
      );
    }

    const lockSlotRecordRepository: Repository<LockSlotRecord> =
      await this.repositoryService.getRepository(LockSlotRecord);

    const queryBuilder =
      lockSlotRecordRepository.createQueryBuilder('lockSlotRecord');

    if (id) {
      queryBuilder.where('lockSlotRecord.id = :id', { id });
    } else if (externalId) {
      queryBuilder.where('lockSlotRecord.externalId = :externalId', {
        externalId,
      });
    }

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: lockSlotRecordRepository,
      alias: 'lockSlotRecord',
      fields: includeRelations?.length ? undefined : fields,
    });

    if (includeSensitiveFields) {
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: lockSlotRecordRepository,
        alias: 'lockSlotRecord',
        sensitiveFields: ['raw'],
      });
    }

    applyLockSlotRecordRelations({
      queryBuilder,
      repository: lockSlotRecordRepository,
      includeRelations,
      fields,
      includeNestedChildren,
    });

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

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    await hydrateLockSlotRecordNestedChildren({
      records: [lockSlotRecord],
      includeRelations,
      includeNestedChildren,
      lockSlotRepository,
    });

    if (!includeSensitiveFields) {
      delete lockSlotRecord.raw;
    }

    return { data: lockSlotRecord };
  }
}
