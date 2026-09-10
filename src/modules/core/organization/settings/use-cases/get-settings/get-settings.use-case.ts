import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Settings } from '../../entities/settings.entity';
import { applySettingsDefaults } from '../../shared/settings-defaults.util';
import { applyActiveSettingsFilter } from '../../shared/settings-singleton.util';
import { GetSettingsDto } from './get-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSettingsUseCase {
  private cachedActiveSettings: Settings | undefined;

  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getSettingsDto: GetSettingsDto,
  ): Promise<CommonSingleResponseDto<Settings>> {
    // INPUT DESTRUCTURING

    const { id, includeDeleted, fields, includeRelations } = getSettingsDto;

    const canUseActiveCache =
      !id && !includeDeleted && !fields?.length && !includeRelations?.length;
    if (canUseActiveCache && this.cachedActiveSettings) {
      return { data: this.cachedActiveSettings };
    }

    // REPOSITORY

    const settingsRepository: Repository<Settings> =
      await this.repositoryService.getRepository(Settings);

    // BUILD QUERY

    const queryBuilder = settingsRepository.createQueryBuilder('settings');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('settings.id = :id', { id });
    } else {
      applyActiveSettingsFilter(queryBuilder);
      queryBuilder.orderBy('settings.id', 'ASC').take(1);
    }

    // INCLUDE DELETED RECORDS (only when fetching by id)

    if (id) {
      RepositoryUtils.applyActiveFilter({
        queryBuilder,
        alias: 'settings',
        includeDeleted,
      });
    }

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

    // QUERY EXECUTION

    const settings = await RepositoryUtils.getEntityByQueryBuilder<Settings>({
      queryBuilder,
      logger: this.logger,
    });

    if (!settings) {
      const identifier =
        id !== undefined && id !== null ? `ID ${id}` : 'singleton record';
      throw new NotFoundException(
        `Settings with ${identifier} not found. Please provide a valid identifier or ensure a default record exists.`,
      );
    }

    // RESPONSE

    const settingsWithDefaults = applySettingsDefaults(settings);
    if (canUseActiveCache) {
      this.cachedActiveSettings = settingsWithDefaults;
    }

    return { data: settingsWithDefaults };
  }
}
