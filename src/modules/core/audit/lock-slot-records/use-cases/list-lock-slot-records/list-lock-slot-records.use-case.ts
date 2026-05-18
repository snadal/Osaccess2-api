import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import {
  ACCESS_KEY_ENTITY_FIELDS_ENUM,
  AccessKey,
} from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { ListAccessKeysUseCase } from 'src/modules/core/access/access-keys/use-cases/list-access-keys/list-access-keys.use-case';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import { applyLockSlotRecordRelations } from '../../utils/apply-lock-slot-record-relations';
import { ListLockSlotRecordsDto } from './list-lock-slot-records.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListLockSlotRecordsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly listAccessKeysUseCase: ListAccessKeysUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
  ) {}

  async execute(
    listLockSlotRecordsDto: ListLockSlotRecordsDto,
  ): Promise<CommonListResponseDto<LockSlotRecord>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      lockIds,
      createdAtStart,
      createdAtEnd,
      lockDateStart,
      lockDateEnd,
      recordTypes,
      success,
      keyboardPwd,
      userIds,
      accessPolicyIds,
      accessCredentialIds,
      keyIds,
      buildingIds,
      spacesIds,
      subSpacesIds,
      lockSlotIds,
      includeSensitiveFields,
      fields,
      includeRelations,
      includeNestedChildren,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listLockSlotRecordsDto;

    // REPOSITORY

    const lockSlotRecordRepository: Repository<LockSlotRecord> =
      await this.repositoryService.getRepository(LockSlotRecord);

    // BUILD QUERY

    const queryBuilder =
      lockSlotRecordRepository.createQueryBuilder('lockSlotRecord');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('lockSlotRecord.id IN (:...ids)', { ids });
    }

    if (lockIds?.length > 0) {
      queryBuilder.andWhere('lockSlotRecord.lockExternalId IN (:...lockIds)', {
        lockIds,
      });
    }

    // FILTER BY LOCK SLOT (via buildingIds, spacesIds, subSpacesIds, lockSlotIds)

    if (
      [lockSlotIds, buildingIds, spacesIds, subSpacesIds].some(
        arr => arr?.length > 0,
      )
    ) {
      const lockSlotList = await this.listLockSlotsUseCase.execute({
        ids: lockSlotIds,
        buildingIds,
        spaceIds: spacesIds,
        subSpaceIds: subSpacesIds,
      });

      const consultedLockIds = lockSlotList?.data
        ?.filter((lockSlot: LockSlot) => lockSlot?.lockId)
        ?.map((lockSlot: LockSlot) => lockSlot.lockId);
      if (consultedLockIds?.length) {
        queryBuilder.andWhere(
          'lockSlotRecord.lockExternalId IN (:...consultedLockIds)',
          {
            consultedLockIds,
          },
        );
      }
    }

    // FILTER BY ACCESS_KEY (via userIds, accessPolicyIds, accessCredentialIds, accessKeyIds)

    if (
      [userIds, accessPolicyIds, accessCredentialIds].some(
        arr => arr?.length > 0,
      )
    ) {
      const keyList = await this.listAccessKeysUseCase.execute({
        ids: keyIds,
        userIds,
        accessPolicyIds,
        accessCredentialIds,
        fields: [ACCESS_KEY_ENTITY_FIELDS_ENUM.ID],
      });

      const consultedAccessKeyIds = keyList?.data?.map(
        (key: AccessKey) => key.id,
      );
      if (consultedAccessKeyIds?.length) {
        queryBuilder.andWhere(
          'lockSlotRecord.keyId IN (:...consultedAccessKeyIds)',
          {
            consultedAccessKeyIds,
          },
        );
      }
    }

    if (keyIds?.length > 0) {
      queryBuilder.andWhere('lockSlotRecord.keyId IN (:...keyIds)', {
        keyIds,
      });
    }

    if (success !== undefined) {
      queryBuilder.andWhere('lockSlotRecord.isSuccess = :success', {
        success,
      });
    }

    if (recordTypes?.length > 0) {
      queryBuilder.andWhere('lockSlotRecord.type IN (:...recordTypes)', {
        recordTypes,
      });
    }

    if (keyboardPwd) {
      queryBuilder.andWhere(
        'lockSlotRecord.access-keyValue = :access-keyboardPwd',
        {
          keyboardPwd,
        },
      );
    }

    // DATE RANGE FILTERS

    if (createdAtStart) {
      queryBuilder.andWhere('lockSlotRecord.createdAt >= :createdAtStart', {
        createdAtStart,
      });
    }

    if (createdAtEnd) {
      queryBuilder.andWhere('lockSlotRecord.createdAt <= :createdAtEnd', {
        createdAtEnd,
      });
    }

    if (lockDateStart) {
      queryBuilder.andWhere('lockSlotRecord.lockDate >= :lockDateStart', {
        lockDateStart,
      });
    }

    if (lockDateEnd) {
      queryBuilder.andWhere('lockSlotRecord.lockDate <= :lockDateEnd', {
        lockDateEnd,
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

    applyLockSlotRecordRelations({
      queryBuilder,
      repository: lockSlotRecordRepository,
      includeRelations,
      includeNestedChildren,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: lockSlotRecordRepository,
      alias: 'lockSlotRecord',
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

    const [lockSlotRecords, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<LockSlotRecord>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION

    if (ids?.length > 0) {
      const foundIds = lockSlotRecords.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some lock slot records were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<LockSlotRecord>({
      data: lockSlotRecords,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
