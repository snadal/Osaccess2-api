import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../entities/access-key.entity';
import { ListAccessKeysDto } from './list-access-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListAccessKeysUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listAccessKeysDto: ListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      types,
      extensions,
      isRecorded,
      //userIds,
      //accessPolicyIds,
      accessCredentialIds,
      lockSlotIds,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listAccessKeysDto;

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // BUILD QUERY

    const queryBuilder = keyRepository.createQueryBuilder('accessKey');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('accessKey.id IN (:...ids)', { ids });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('accessKey.type IN (:...types)', { types });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('accessKey.extension IN (:...extensions)', {
        extensions,
      });
    }

    if (isRecorded !== undefined) {
      queryBuilder.andWhere('accessKey.isRecorded = :isRecorded', {
        isRecorded,
      });
    }

    if (accessCredentialIds?.length > 0) {
      // accessCredentialId is @RelationId — filter via relation join, not QB column path.
      queryBuilder.innerJoin(
        'accessKey.accessCredential',
        'accessKeyCredential',
        'accessKeyCredential.id IN (:...accessCredentialIds)',
        { accessCredentialIds },
      );
    }

    if (lockSlotIds?.length > 0) {
      // lockSlotId is @RelationId — filter via relation join, not QB column path.
      queryBuilder.innerJoin(
        'accessKey.lockSlot',
        'accessKeyLockSlot',
        'accessKeyLockSlot.id IN (:...lockSlotIds)',
        { lockSlotIds },
      );
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessKey',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: keyRepository,
      alias: 'accessKey',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['raw']; // Define per entity
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: keyRepository,
        alias: 'accessKey',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: keyRepository,
      alias: 'accessKey',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: keyRepository,
      alias: 'accessKey',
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

    const [keys, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessKey>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION

    if (ids?.length > 0) {
      const foundIds = keys.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some accessKeys were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<AccessKey>({
      data: keys,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
