import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessPolicy } from '../../entities/access-policy.entity';
import { ListAccessPolicyDto } from './list-access-policy.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListAccessPolicyUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listAccessPolicyDto: ListAccessPolicyDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeDeleted,
      fields,
      include,
      extensions,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listAccessPolicyDto;

    // REPOSITORY

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);

    // BUILD QUERY

    const queryBuilder =
      accessPolicyRepository.createQueryBuilder('access-policy');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('access-policy.id IN (:...ids)', { ids });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('access-policy.extension IN (:...extensions)', {
        extensions,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'access-policy',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'access-policy',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'access-policy',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'access-policy',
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

    const [accessPolicies, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessPolicy>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<AccessPolicy>({
      data: accessPolicies,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
