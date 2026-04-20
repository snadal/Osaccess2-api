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

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { ListExtensionSettingsDto } from './list-extension-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListExtensionSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listExtensionSettingsDto: ListExtensionSettingsDto,
  ): Promise<CommonListResponseDto<ExtensionSettings>> {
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
    } = listExtensionSettingsDto;

    // REPOSITORY

    const extensionSettingsRepository: Repository<ExtensionSettings> =
      await this.repositoryService.getRepository(ExtensionSettings);

    // BUILD QUERY

    const queryBuilder =
      extensionSettingsRepository.createQueryBuilder('extensionSettings');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('extensionSettings.id IN (:...ids)', { ids });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'extensionSettings',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: extensionSettingsRepository,
      alias: 'extensionSettings',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: extensionSettingsRepository,
      alias: 'extensionSettings',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: extensionSettingsRepository,
      alias: 'extensionSettings',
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

    const [extensionSettingsList, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<ExtensionSettings>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<ExtensionSettings>({
      data: extensionSettingsList,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
