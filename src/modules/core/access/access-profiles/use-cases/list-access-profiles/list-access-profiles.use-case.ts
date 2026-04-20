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

import { AccessProfile } from '../../entities/access-profile.entity';
import { ListAccessProfilesDto } from './list-access-profiles.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListAccessProfilesUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listAccessProfilesDto: ListAccessProfilesDto,
  ): Promise<CommonListResponseDto<AccessProfile>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeDeleted,
      extensions,
      fields,
      include,
      search,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listAccessProfilesDto;

    // REPOSITORY

    const accessProfileRepository: Repository<AccessProfile> =
      await this.repositoryService.getRepository(AccessProfile);

    // BUILD QUERY

    const queryBuilder =
      accessProfileRepository.createQueryBuilder('accessProfile');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('accessProfile.id IN (:...ids)', { ids });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('accessProfile.extension IN (:...extensions)', {
        extensions,
      });
    }

    if (search?.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere('LOWER(accessProfile.name) LIKE :q', { q });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessProfile',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessProfileRepository,
      alias: 'accessProfile',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessProfileRepository,
      alias: 'accessProfile',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: accessProfileRepository,
      alias: 'accessProfile',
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

    const [accessProfiles, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessProfile>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<AccessProfile>({
      data: accessProfiles,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
