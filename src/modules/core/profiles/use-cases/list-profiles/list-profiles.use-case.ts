import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Profile } from '../../entities/profile.entity';
import { ListProfilesDto } from './list-profiles.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListProfilesUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listProfilesDto: ListProfilesDto,
  ): Promise<CommonListResponseDto<Profile>> {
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
    } = listProfilesDto;

    // REPOSITORY

    const profileRepository: Repository<Profile> =
      await this.repositoryService.getRepository(Profile);

    // BUILD QUERY

    const queryBuilder = profileRepository.createQueryBuilder('profile');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('profile.id IN (:...ids)', { ids });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('profile.extension IN (:...extensions)', {
        extensions,
      });
    }

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere('LOWER(profile.name) LIKE :q', { q });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'profile',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: profileRepository,
      alias: 'profile',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: profileRepository,
      alias: 'profile',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: profileRepository,
      alias: 'profile',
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

    const [profiles, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Profile>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<Profile>({
      data: profiles,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
