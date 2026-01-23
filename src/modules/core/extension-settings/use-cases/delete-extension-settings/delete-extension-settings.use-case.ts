import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { DeleteExtensionSettingsDto } from './delete-extension-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteExtensionSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteExtensionSettingsDto: DeleteExtensionSettingsDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteExtensionSettingsDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const extensionSettingsRepository: Repository<ExtensionSettings> =
      await this.repositoryService.getRepository(ExtensionSettings);

    // FIND EXISTING MODEL (only active extension settings)

    const existingExtensionSettings = await extensionSettingsRepository.findOne(
      {
        where: { id, isActive: true },
      },
    );

    if (!existingExtensionSettings) {
      throw new NotFoundException(
        `Extension settings with id ${id} not found.`,
      );
    }

    // SOFT DELETE MODEL

    existingExtensionSettings.isActive = false;
    existingExtensionSettings.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: extensionSettingsRepository,
      entity: existingExtensionSettings,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Extension settings deleted successfully' } };
  }
}
