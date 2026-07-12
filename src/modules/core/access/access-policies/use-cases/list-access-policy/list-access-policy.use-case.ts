import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Brackets, Repository } from 'typeorm';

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
      ids: rawIds,
      ownerIds: rawOwnerIds,
      includeDeleted,
      openReservationsOnly,
      fields,
      include,
      extensions: rawExtensions,
      page = 1,
      limit = 10,
      search,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listAccessPolicyDto;

    const ids = ClassTransformerUtils.transformToNumberArray(rawIds);
    const ownerIds = ClassTransformerUtils.transformToNumberArray(rawOwnerIds);
    const extensions = ClassTransformerUtils.transformToStringArray(
      rawExtensions,
    ) as typeof listAccessPolicyDto.extensions;

    // REPOSITORY

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);

    // BUILD QUERY

    const queryBuilder =
      accessPolicyRepository.createQueryBuilder('accessPolicy');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('accessPolicy.id IN (:...ids)', { ids });
    }

    if (ownerIds.length > 0) {
      RepositoryUtils.applyManyToOneIdFilter({
        queryBuilder,
        repository: accessPolicyRepository,
        alias: 'accessPolicy',
        relation: 'owner',
        ids: ownerIds,
      });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('accessPolicy.extension IN (:...extensions)', {
        extensions,
      });
    }

    const searchTerm = search?.trim();
    if (searchTerm) {
      const searchPattern = `%${searchTerm}%`;

      queryBuilder.leftJoin('accessPolicy.owner', 'searchOwner');
      queryBuilder.leftJoin('accessPolicy.spaces', 'searchSpace');
      queryBuilder.andWhere(
        new Brackets(qb => {
          qb.where('accessPolicy.code ILIKE :searchPattern', { searchPattern });
          qb.orWhere('searchOwner.email ILIKE :searchPattern', {
            searchPattern,
          });
          qb.orWhere('CAST(searchSpace.code AS TEXT) ILIKE :searchPattern', {
            searchPattern,
          });
        }),
      );
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessPolicy',
      includeDeleted,
    });

    if (openReservationsOnly) {
      queryBuilder.andWhere('accessPolicy.isActive = :openIsActive', {
        openIsActive: true,
      });
      queryBuilder.andWhere('accessPolicy.checkOutAt IS NULL');
      queryBuilder.andWhere(
        '(accessPolicy.validTo IS NULL OR accessPolicy.validTo >= :openNow)',
        { openNow: new Date() },
      );
    }

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'accessPolicy',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'accessPolicy',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'accessPolicy',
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
