import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { CreateExtensionSettingsDto } from './create-extension-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateExtensionSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createExtensionSettingsDto: CreateExtensionSettingsDto,
  ): Promise<CommonSingleResponseDto<ExtensionSettings>> {
    // INPUT DESTRUCTURING

    const { ...rest } = createExtensionSettingsDto;

    // INPUT VALIDATION

    // REPOSITORY

    const extensionSettingsRepository: Repository<ExtensionSettings> =
      await this.repositoryService.getRepository(ExtensionSettings);

    // CONFLICT VALIDATION

    // CREATE MODEL

    const createdExtensionSettingsModel = extensionSettingsRepository.create({
      ...rest,
      isActive: true,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedExtensionSettings = await RepositoryUtils.save({
      repository: extensionSettingsRepository,
      entity: createdExtensionSettingsModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedExtensionSettings };
  }
}
