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

import { Settings } from '../../entities/settings.entity';
import { ListSettingsDto } from './list-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listSettingsDto: ListSettingsDto,
  ): Promise<CommonListResponseDto<Settings>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listSettingsDto;

    // REPOSITORY

    const settingsRepository: Repository<Settings> =
      await this.repositoryService.getRepository(Settings);

    // BUILD QUERY

    const queryBuilder =
      settingsRepository.createQueryBuilder('settings');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('settings.id IN (:...ids)', { ids });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'settings',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: settingsRepository,
      alias: 'settings',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: settingsRepository,
      alias: 'settings',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: settingsRepository,
      alias: 'settings',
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

    const [settingsList, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Settings>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<Settings>({
      data: settingsList,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
