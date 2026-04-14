import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessCredential } from '../../entities/access-credential.entity';
import { ListAccessCredentialsDto } from './list-access-credentials.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListAccessCredentialsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listAccessCredentialsDto: ListAccessCredentialsDto,
  ): Promise<CommonListResponseDto<AccessCredential>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      types,
      extensions,
      includeDeleted,
      fields,
      include,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listAccessCredentialsDto;

    // REPOSITORY

    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    // BUILD QUERY

    const queryBuilder =
      accessCredentialRepository.createQueryBuilder('access-credential');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('access-credential.id IN (:...ids)', { ids });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('access-credential.type IN (:...types)', { types });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('access-credential.extension IN (:...extensions)', {
        extensions,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'access-credential',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'access-credential',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'access-credential',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'access-credential',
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

    const [accessCredentials, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessCredential>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<AccessCredential>({
      data: accessCredentials,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
