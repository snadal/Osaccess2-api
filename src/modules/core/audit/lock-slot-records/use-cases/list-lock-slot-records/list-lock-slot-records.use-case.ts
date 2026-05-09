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

import {
  LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM,
  LockSlotRecord,
} from '../../entities/lock-slot-record.entity';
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
          'lockSlotRecord.access-keyId IN (:...consultedAccessKeyIds)',
          {
            consultedAccessKeyIds,
          },
        );
      }
    }

    if (keyIds?.length > 0) {
      queryBuilder.andWhere(
        'lockSlotRecord.access-keyId IN (:...access-keyIds)',
        {
          keyIds,
        },
      );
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

    // INCLUDE RELATIONS

    /* RepositoryUtils.applyRelations({
      queryBuilder,
      repository: lockSlotRecordRepository,
      alias: 'lockSlotRecord',
      relations: includeRelations,
    }); */

    if (includeNestedChildren && includeRelations?.length > 0) {
      // Optimized relations with specific field selection

      // If 'accessKey' is included: only id + nested relations (accessCredential.id, accessPolicy.id, and accessPolicy.owner)
      if (
        includeRelations.includes(
          LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM.ACCESS_KEY,
        )
      ) {
        queryBuilder.leftJoin('lockSlotRecord.access-key', 'access-key');
        queryBuilder.addSelect(['access-key.id']);

        queryBuilder.leftJoin(
          'access-key.access-credential',
          'access-credential',
        );
        queryBuilder.addSelect(['access-credential.id']);

        // accessPolicy: only id
        queryBuilder.leftJoin(
          'access-credential.access-policy',
          'access-policy',
        );
        queryBuilder.addSelect(['access-policy.id']);

        // owner (user from accessPolicy): only id, name, email, accessProfileId
        queryBuilder.leftJoin('access-policy.owner', 'owner');
        queryBuilder.addSelect([
          'owner.id',
          'owner.name',
          'owner.email',
          'owner.access-profileId',
        ]);
      }

      // If 'lockSlot' is included: only id + nested relations with optimized field selection
      if (
        includeRelations.includes(
          LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM.LOCK_SLOT,
        )
      ) {
        // lockSlot: only id
        queryBuilder.leftJoin('lockSlotRecord.lockSlot', 'lockSlot');
        queryBuilder.addSelect(['lockSlot.id', 'lockSlot.name']);

        // subSpace: only id
        queryBuilder.leftJoin('lockSlot.subSpace', 'subSpace');
        queryBuilder.addSelect(['subSpace.id']);

        // space: only type, id, code, description
        queryBuilder.leftJoin('subSpace.space', 'space');
        queryBuilder.addSelect([
          'space.id',
          'space.type',
          'space.code',
          'space.description',
        ]);

        // floor: only id, name
        queryBuilder.leftJoin('space.floor', 'floor');
        queryBuilder.addSelect(['floor.id', 'floor.name']);

        // building: only id, name
        queryBuilder.leftJoin('floor.building', 'building');
        queryBuilder.addSelect(['building.id', 'building.name']);
      }

      // ONLY FOR GATEWAY_UNLOCK TYPE
      // If 'user' is included: only id, name, email, accessProfileId
      if (
        includeRelations.includes(LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM.USER)
      ) {
        queryBuilder.leftJoin('lockSlotRecord.user', 'user');
        queryBuilder.addSelect([
          'user.id',
          'user.name',
          'user.email',
          'user.access-profileId',
        ]);
      }
    } else {
      // Default behavior: include full relations
      RepositoryUtils.applyRelations({
        queryBuilder,
        repository: lockSlotRecordRepository,
        alias: 'lockSlotRecord',
        relations: includeRelations,
      });
    }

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
