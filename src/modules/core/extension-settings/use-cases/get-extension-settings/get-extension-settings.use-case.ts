import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { GetExtensionSettingsDto } from './get-extension-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetExtensionSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getExtensionSettingsDto: GetExtensionSettingsDto,
  ): Promise<CommonSingleResponseDto<ExtensionSettings>> {
    // INPUT DESTRUCTURING

    const { id, includeDeleted, fields, includeRelations } =
      getExtensionSettingsDto;

    // INPUT VALIDATION

    // At least one of id must be provided
    if (!id) {
      throw new BadRequestException(
        'Missing required fields. Please provide id.',
      );
    }

    // REPOSITORY

    const extensionSettingsRepository: Repository<ExtensionSettings> =
      await this.repositoryService.getRepository(ExtensionSettings);

    // BUILD QUERY

    const queryBuilder =
      extensionSettingsRepository.createQueryBuilder('extensionSettings');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('extensionSettings.id = :id', { id });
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

    // QUERY EXECUTION

    const extensionSettings =
      await RepositoryUtils.getEntityByQueryBuilder<ExtensionSettings>({
        queryBuilder,
        logger: this.logger,
      });

    if (!extensionSettings) {
      const identifier = `ID ${id}`;
      throw new NotFoundException(
        `Extension settings with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: extensionSettings };
  }
}
